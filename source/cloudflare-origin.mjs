// Bilingual Cloudflare origin article. Build-time content and scoped lab assets.
const styles=`.origin-story{--ink:#0d2943;--blue:#1456b6;--teal:#006a60;--line:#d5e1eb;--pale:#f1f6fb;--mint:#7aefd2;color:var(--ink);font-size:clamp(16px,2vw,18px);line-height:1.62;width:min(92%,1050px);margin:38px auto;overflow-wrap:anywhere}
.origin-story .row{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.origin-story .small{font-size:15px;color:#486279}
.origin-story p{margin:0 0 18px;overflow-wrap:anywhere}
.origin-story .poll h2{color:white}
.origin-story .choices button{line-height:1.45}
.origin-story #origin-demo,.origin-story #origin-lab{scroll-margin-top:16px}
.origin-story button,.origin-story select{font:inherit;color:inherit;cursor:pointer;background:white;border:1px solid #90a8be;border-radius:7px;font-size:15px;font-weight:600;min-height:44px;padding:8px 14px}
.origin-story button:hover,.origin-story select:hover{background:#e6f4ff}
.origin-story button[aria-pressed=true]{background:var(--ink);color:white;border-color:var(--ink)}
.origin-story a{text-decoration:underline;color:var(--blue);text-underline-offset:3px}
.origin-story a:hover{text-decoration-thickness:2px}
.origin-story a:focus-visible,.origin-story button:focus-visible,.origin-story select:focus-visible,.origin-story summary:focus-visible{outline:3px solid #ed8a12;outline-offset:3px}
.origin-story .eyebrow{font-size:13px;letter-spacing:.13em;text-transform:uppercase;font-weight:750;color:var(--teal)}
.origin-story h2,.origin-story h3{line-height:1.13;text-wrap:balance;margin:0;letter-spacing:-.037em}
.origin-story .poll{background:#0b2946;border-radius:20px;padding:clamp(20px,4vw,42px);color:white}
.origin-story .poll h2,.origin-story .lab h2{margin:10px 0 16px;font-size:clamp(25px,3.4vw,34px)}
.origin-story .poll .eyebrow{color:var(--mint)}
.origin-story .poll p{color:#e1ebf4;max-width:880px}
.origin-story .ribbon{display:grid;grid-template-columns:repeat(10,1fr);gap:5px;margin:24px 0 12px}
.origin-story .ribbon div{display:grid;place-items:center;font-size:14px;font-weight:700;font-variant-numeric:tabular-nums;min-height:43px;background:#335472;border-radius:5px;color:#fff}
.origin-story .ribbon div.hy{color:#083a37;background:var(--mint)}
.origin-story .ribbon div.cl{color:#51300d;background:#ffca80}
.origin-story .legend{display:flex;flex-wrap:wrap;column-gap:24px;row-gap:6px;font-size:15px}
.origin-story .legend i{display:inline-block;height:11px;width:11px;border-radius:2px;margin-right:7px;background:#6689a9}
.origin-story .legend i.hy{background:var(--mint)}
.origin-story .legend i.cl{background:#ffca80}
.origin-story .choices{display:flex;gap:10px;margin-top:24px}
.origin-story .choices button{flex:1;color:#fff;background:#12395c;border-color:#62809c;font-size:25px;font-weight:750;padding:9px 2px}
.origin-story .choices button:hover,.origin-story .choices button[aria-pressed=true]{color:var(--ink);background:var(--mint)}
.origin-story #answer{margin-top:16px;font-size:17px}
.origin-story #answer:empty{display:none}
.origin-story .poll .reset{background:none;color:#fff;border:0;text-decoration:underline;text-underline-offset:4px;padding:0 3px;min-height:30px}
.origin-story article{max-width:760px;margin:auto}
.origin-story article{padding:2px 0 20px}
.origin-story article h2{font-size:clamp(27px,3.6vw,36px);margin:42px 0 16px}
.origin-story article h3{font-size:23px;margin:26px 0 10px}
.origin-story article .cta h2{margin-top:0;font-size:27px}
.origin-story .sources{display:block}
.origin-story .lab select option{background:#fff;color:#0d2943}
.origin-story strong{font-weight:700}
.origin-story code{font: .91em/1.45 ui-monospace,monospace;color:#0a4670;background:#eaf2f8;padding:.08em .23em;border-radius:4px;overflow-wrap:anywhere}
.origin-story .lab{background:var(--pale);border:1px solid var(--line);border-radius:20px;padding:clamp(16px,3.8vw,38px);margin:4px 0 0}
.origin-story .knobs,.origin-story .scores{display:grid;gap:12px;grid-template-columns:1fr 1fr}
.origin-story label{font-size:15px;font-weight:700;display:block;min-width:0}
.origin-story select{appearance:auto;display:block;margin-top:7px;width:100%;max-width:100%}
.origin-story .scores{margin:18px 0 15px;grid-template-columns:repeat(3,1fr)}
.origin-story .score{border:1px solid var(--line);padding:16px;border-radius:9px;background:white;font-size:15px;line-height:1.4;font-weight:650}
.origin-story .score b{display:block;color:var(--teal);font-size:36px;letter-spacing:-1px}
.origin-story .score small{color:#435e77;font-size:14px;font-weight:500}
.origin-story .track{height:6px;background:#dce6ed;border-radius:4px;margin:8px 0}
.origin-story .track div{height:100%;background:#038672;border-radius:4px}
.origin-story #message{border-left:4px solid var(--teal);padding:4px 0 4px 16px;font-size:17px;margin:16px 0}
.origin-story table{border-collapse:collapse;width:100%;font-size:16px;line-height:1.5;text-align:left;table-layout:fixed}
.origin-story th,.origin-story td{padding:11px 9px;border-bottom:1px solid #c7d6e3;vertical-align:top}
.origin-story th{font-size:14px;color:#435e77}
.origin-story td:first-child{font-weight:600}
.origin-story td code{background:none;padding:0}
.origin-story details{margin:15px 0}
.origin-story summary{cursor:pointer;font-weight:650;font-size:16px}
.origin-story li{margin:0 0 14px}
.origin-story ol,.origin-story ul{padding-left:1.3em}
.origin-story li::marker{font-weight:700;color:var(--teal)}
.origin-story .block{padding:18px;background:var(--pale);border-left:4px solid #3181c4;font-size:16px;margin-bottom:19px}
.origin-story .block code{padding:0}
.origin-story .block div+div{margin-top:10px}
.origin-story .cta{background:#e8f7f3;border-radius:14px;padding:25px;margin:38px 0 24px}
.origin-story .cta h2{margin-top:0;font-size:27px}
.origin-story .cta a{color:#005c50;font-weight:700}
.origin-story .sources{font-size:16px}
.origin-story .sources li{margin-bottom:5px}@media(max-width:680px){
.origin-story .ribbon{gap:3px}
.origin-story .ribbon div{min-height:36px;font-size:12px}
.origin-story .legend{font-size:14px;column-gap:15px}
.origin-story .scores,.origin-story .knobs{grid-template-columns:1fr}
.origin-story .score{display:grid;grid-template-columns:1fr auto;align-items:center;gap:1px 12px;padding:12px}
.origin-story .score b{grid-column:2;grid-row:1/3;font-size:30px}
.origin-story .track{grid-row:3;grid-column:1/3}
.origin-story .score small{grid-row:2}
.origin-story .lab .row{gap:5px}
.origin-story table,.origin-story tbody,.origin-story tr,.origin-story td{display:block}
.origin-story thead{display:none}
.origin-story td{padding:1px 0;border:none}
.origin-story tr{padding:10px 0;border-bottom:1px solid var(--line)}
.origin-story td:before{content:attr(data-col) " · ";font-size:13px;font-weight:500;color:#415f73}
.origin-story .lab .eyebrow{font-size:12px}
.origin-story .cta{padding:19px}}
@media (max-width: 375px) {
  .origin-story .choices button {
    font-size: clamp(20px, 6.4vw, 24px);
    white-space: nowrap;
  }
  .origin-story .block { padding-inline: 10px; }
  .origin-story .block code { font-size: clamp(13px, 3.85vw, 14px); }
}
@media (min-width: 681px) {
  .origin-story .score { display: flex; flex-direction: column; }
  .origin-story .score b { margin-top: auto; }
}`
const script=`(()=>{
'use strict';
const $=id=>document.getElementById(id);
const es=document.documentElement.lang==='es';
let choice=null;
const t=(en,sp)=>es?sp:en;
const groups=['X25519','X25519MLKEM768','P-256','UNK','blank'];
function quiz(){
 document.querySelectorAll('#origin-demo [data-q]').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.q===choice));b.textContent=b.dataset.q+t('%',' %')});
 $('answer').textContent=choice?({
 '10':t('10% counts the whole page, including eight files that never reached the origin. Among the two requests with known origin groups, one used hybrid key exchange. That gives 50%.','El 10 % incluye ocho archivos que nunca llegaron al origen. De las dos solicitudes con grupo de origen conocido, una usó intercambio híbrido. El resultado es un 50 %.'),
 '50':t('Exactly. One of two requests with a known origin group used hybrid key exchange. The stock API still needs attention.','Correcto. Una de las dos solicitudes con grupo conocido en el origen usó intercambio híbrido. Falta revisar la API de existencias.'),
 '100':t('100% describes the browser connection. At the origin, only the price request used hybrid key exchange. That gives 1 out of 2, or 50%.','El 100 % corresponde al tramo del navegador. En el origen, solo la solicitud de precios usó intercambio híbrido. Es una de dos, o sea, un 50 %.')})[choice]:'';
}
function update(){
 const hits=Number($('hits').value), stock=$('stock').value, total=hits+2, hybrid=1+Number(stock===groups[1]), known=2-Number(['UNK','blank'].includes(stock));
 [[total,total],[hybrid,known],[hybrid,total]].forEach(([num,den],i)=>{
 const percent=num*100/den;$('n'+i).textContent=percent+t('%',' %');$('d'+i).textContent=num+' / '+den+t(' requests',' solicitudes');$('bar'+i).style.width=percent+'%';
 });
 const cached=t('Served from cache','Respuesta de la caché'),hy=t('Hybrid','Híbrido'),cl=t('Classical','Clásico');
 let rows=[];
 if(hits)rows.push([hits+t(' files',' archivos'),'""',cached]);
 rows.push(['/prices',groups[1],hy],['/stock',stock==='blank'?'""':stock,stock==='UNK'?t('TLS · unknown group','TLS · grupo desconocido'):stock==='blank'?t('No origin TLS recorded','Sin registro de TLS al origen'):stock===groups[1]?hy:cl]);
 $('log').replaceChildren();
 for(let data of rows){let tr=$('log').insertRow();data.forEach((v,i)=>{let td=tr.insertCell();td.dataset.col=document.querySelectorAll('#origin-lab th')[i].textContent;let el=document.createElement(i===1?'code':'span');el.textContent=v;td.append(el)})}
 $('message').textContent=stock==='UNK'?t('Only prices count toward 100% (1/1). Stock used TLS, but its group is unknown. Keep the review open.','Solo los precios cuentan para el 100 % (1/1). Las existencias usaron TLS, pero se desconoce el grupo. Mantenga abierta la revisión.'):stock==='blank'?t('100% covers prices alone. No origin TLS was recorded for stock. Check how Cloudflare served it and whether the origin received plain HTTP.','El 100 % solo cubre los precios. No consta TLS al origen para las existencias. Compruebe cómo respondió Cloudflare y si el origen recibió la solicitud por HTTP sin cifrar.'):hybrid===2?t('Both API requests used hybrid key exchange. This sample covers two routes. Check other routes separately.','Ambas solicitudes a las API usaron intercambio híbrido. La muestra cubre dos rutas. Verifique las demás por separado.'):t('Prices used hybrid key exchange. Stock used '+stock+'. Changing the cache count leaves the origin result at 50%.','Los precios usaron intercambio híbrido. Las existencias usaron '+stock+'. Cambiar la cantidad de archivos en caché mantiene el resultado del origen en un 50 %.');
}

const links=Array.from(document.querySelectorAll('a.lang[hreflang]'), link=>[link,link.getAttribute('href').replace(/index[.]html$/,'')]);
const params=new URLSearchParams(location.search);
$('stock').replaceChildren(...groups.map(v=>new Option(v==='blank'?t('Empty field','Campo vacío'):v,v)));
if(groups.includes(params.get('stock')))$('stock').value=params.get('stock');
if(['0','8','18','98'].includes(params.get('hits')))$('hits').value=params.get('hits');
if(['10','50','100'].includes(params.get('answer')))choice=params.get('answer');
function render(anchor){
 quiz();update();
 const saved=new URLSearchParams();
 if($('hits').value!=='8')saved.set('hits',$('hits').value);
 if($('stock').value!=='X25519')saved.set('stock',$('stock').value);
 if(choice)saved.set('answer',choice);
 const suffix=saved.toString();
 for(const [link,base] of links)link.href=base+(suffix?'?'+suffix+'#'+anchor:'');
}
document.querySelectorAll('#origin-demo [data-q]').forEach(b=>b.onclick=()=>{choice=b.dataset.q;render('origin-demo')});
$('again').onclick=()=>{choice=null;render('origin-demo')};
$('reset').onclick=()=>{$('hits').value='8';$('stock').value='X25519';choice=null;render('origin-lab')};
$('hits').onchange=$('stock').onchange=()=>render('origin-lab');
render(location.hash==='#origin-lab'?'origin-lab':'origin-demo');
})();`
export const originCopy={
en:{styles,script,
title:"Does your Cloudflare origin use post-quantum TLS?",
lede:"A retailer’s security team reports 100% post-quantum coverage. Its web team reports 10%. Before anyone changes a server, ask which requests each team counted.",
slug:"cloudflare-origin-post-quantum-tls",
topic:"Infrastructure security",
category:"Cloudflare · PQC",
time:"4 min read + demo",
jump:"Try the Cloudflare TLS quiz",
deck:"Ten requests, eight cache hits and three percentages. Learn how to check which requests used hybrid key exchange between Cloudflare and your origin.",
handoff:"Let’s talk about your TLS connections.",
hint:"Describe one request path. Please leave out confidential details.",
body:`<section class="poll" id="origin-demo"><div class="row"><div class="eyebrow">Browser simulation · 10 fictional requests</div><button class="reset" id="again">Try again</button></div><h2 id="origin-question">Which percentage measures hybrid key exchange at the origin?</h2>
<p>All ten requests used hybrid key exchange from the browser to Cloudflare. Cloudflare served eight files from cache. It fetched prices over hybrid TLS and stock levels over classical TLS.</p>
<div class="ribbon" aria-hidden="true"><div>01</div><div>02</div><div>03</div><div>04</div><div>05</div><div>06</div><div>07</div><div>08</div><div class="hy">09</div><div class="cl">10</div></div><div class="legend"><span><i></i>8 cached files</span><span><i class="hy"></i>1 hybrid · prices</span><span><i class="cl"></i>1 classical · stock</span></div>
<div class="choices"><button aria-pressed="false" data-q="10">10%</button><button aria-pressed="false" data-q="50">50%</button><button aria-pressed="false" data-q="100">100%</button></div><div id="answer" role="status"></div></section>


<article><h2 id="percentages">Three numbers, three questions</h2>
<p>The store wants to know whether it can close a post-quantum cryptography (PQC) rollout. The stock service is the reason to keep it open. Its response came over an encrypted connection that still used a classical key exchange.</p>
<ul><li><strong>100% (10/10)</strong> used hybrid key exchange between the browser and Cloudflare.</li>
<li><strong>50% (1/2)</strong> of requests with an identified origin group used hybrid key exchange. This is the figure for the origin review.</li>
<li><strong>10% (1/10)</strong> of all requests had a confirmed hybrid origin connection. This figure moves when the cache hit rate changes.</li>
</ul>
<p>On December 22, 2026, <a href="https://developers.cloudflare.com/changelog/post/2026-12-22-tls-origin-key-exchange-group/">Cloudflare introduced a response field</a> that lets you check the second connection. The origin is the server Cloudflare contacts when it needs a response. For this store, the price and stock APIs run on separate hosts.</p>
</article>

<section class="lab" id="origin-lab"><div class="row"><div class="eyebrow">Browser simulation · Synthetic data</div><button id="reset">Reset</button></div><h2 id="cache-lab">Can more cache hits change the score?</h2>
<p>Add cached files, then set stock to <code>UNK</code>. Watch the fraction under the origin figure. All browser connections stay hybrid. This demo runs locally and makes no network requests.</p>
<div class="knobs"><label>Files served from cache<select id="hits"><option>0</option><option selected>8</option><option>18</option><option>98</option></select></label><label>Stock API · origin evidence<select id="stock"></select></label></div><div aria-live="polite" aria-atomic="true"><div class="scores"><div class="score"><div>Browser → Cloudflare</div><b id="n0"></b><div class="track"><div id="bar0"></div></div><small id="d0"></small></div><div class="score"><div>Origin · known groups</div><b id="n1"></b><div class="track"><div id="bar1"></div></div><small id="d1"></small></div><div class="score"><div>Origin · all requests</div><b id="n2"></b><div class="track"><div id="bar2"></div></div><small id="d2"></small></div></div><div id="message"></div></div><table><thead><tr><th>Request</th><th>Origin field</th><th>What happened</th></tr>
</thead><tbody id="log"></tbody></table>
<p class="small" style="margin:15px 0 0">The last two figures count confirmed hybrid origin requests using different totals. Several requests may share one TLS connection.</p>
</section>

<article><h2 id="verify-origin">How to check your Cloudflare origin</h2>
<p>For an approved staging test, use a restricted hostname with a harmless, uncached endpoint and a cacheable file. The test headers will be visible to anyone who receives a matching response.</p>
<ol><li><strong>Limit the test.</strong> In Cloudflare, open Rules → Overview → Create rule → Response Header Transform Rule. Match only the test hostname and the two approved paths. Check that your account offers the fields below.</li>
<li><strong>Choose Set dynamic</strong> for each header. The first line in each pair names the header. Enter the second line as its expression.</li>
</ol>
<div class="block"><div><b>X-Lab-Client-Group</b><br><code>cf.tls_client_key_exchange_group</code></div><div><b>X-Lab-Origin-Group</b><br><code>cf.tls_origin_key_exchange_group</code></div></div><ol start="3"><li><strong>Compare two responses.</strong> In your browser’s Network panel, inspect the response headers for the uncached route. Confirm the fetch in the test server logs. Then request the cacheable file until you see <code>CF-Cache-Status: HIT</code>. Check that the client header is present and look for the origin header on each response.</li>
<li><strong>Record the evidence.</strong> For each host, keep the time window, route, cache status, both group values and counts of missing or unknown results. Repeat across representative routes before reporting a percentage.</li>
</ol>
<h2 id="missing-header">When the origin header disappears</h2>
<p><code>X25519MLKEM768</code> combines X25519 with the post-quantum mechanism ML-KEM-768. <code>X25519</code> alone and <code>P-256</code> are classical. <code>UNK</code> means Cloudflare used TLS to the origin but could not identify the group. Keep those requests in a separate count.</p>
<p>An empty origin field can remove the diagnostic header. A cache hit explains one such case. Cloudflare can also generate a response itself or contact the origin over plain HTTP. If the header is missing on a route that should reach the origin, check rule matching, later header changes and the origin’s TLS logs. Escalate confirmed plain HTTP on a route that requires HTTPS.</p>
<p><strong>Close the test.</strong> Disable the temporary rule, restore any previous header settings and verify that the test headers disappear. If the stock API still reports a classical group, have its owner check hybrid support at the TLS endpoint and retest in staging. Keep certificate validation enabled.</p>
<p>These fields describe key exchange. Certificate signatures, stored data and connections beyond the origin need separate checks. If your origin is a load balancer, <a href="https://mallemreseau.com/blog/post-quantum-tls-f5-nginx-kubernetes/">follow the next connections through F5, NGINX and Kubernetes</a>.</p>
<div class="cta"><h2 id="integration-review">Which API would you check first?</h2>
<p>Start with a route that carries information your business must keep private for years. Mallem LLC can help map the connections, identify who owns each one and design a repeatable test.</p>
<a href="https://mallemreseau.com/services/application-integration/">Explore application integration services →</a></div><div class="sources"><h3>Cloudflare references</h3>
<ul><li><a href="https://developers.cloudflare.com/ruleset-engine/rules-language/fields/reference/cf.tls_origin_key_exchange_group/">Origin group values, including empty and unknown</a></li>
<li><a href="https://developers.cloudflare.com/ruleset-engine/rules-language/fields/reference/cf.tls_client_key_exchange_group/">Client key exchange group</a></li>
<li><a href="https://developers.cloudflare.com/rules/transform/response-header-modification/create-dashboard/">Create a response header rule</a></li>
<li><a href="https://developers.cloudflare.com/rules/transform/response-header-modification/">Empty values and rule order</a></li>
<li><a href="https://developers.cloudflare.com/cache/concepts/cache-responses/">Cache status codes</a></li>
<li><a href="https://developers.cloudflare.com/fundamentals/reference/connection-limits/">Connection reuse</a></li>
<li><a href="https://developers.cloudflare.com/ssl/post-quantum-cryptography/pqc-to-origin/">Post-quantum key exchange with origin servers</a></li>
</ul>
</div></article>
`},
es:{styles,script,
title:"¿Usa su servidor de origen TLS poscuántico con Cloudflare?",
lede:"El equipo de seguridad de una tienda informa de una cobertura poscuántica del 100 %. El equipo web obtiene un 10 %. Antes de cambiar un servidor, conviene preguntar qué solicitudes contó cada equipo.",
slug:"tls-poscuantico-origen-cloudflare",
topic:"Seguridad de infraestructura",
category:"Cloudflare · PQC",
time:"4 min de lectura + demo",
jump:"Probar el simulador de Cloudflare",
deck:"Diez solicitudes, ocho respuestas desde la caché y tres porcentajes. Compruebe qué conexiones con el origen usaron intercambio de claves híbrido.",
handoff:"Hablemos de sus conexiones TLS.",
hint:"Describa el recorrido de una solicitud sin incluir datos confidenciales.",
body:`<section class="poll" id="origin-demo"><div class="row"><div class="eyebrow">Simulación en el navegador · 10 solicitudes ficticias</div><button class="reset" id="again">Reintentar</button></div><h2 id="origin-question">¿Qué porcentaje de las solicitudes al origen usó intercambio híbrido?</h2>
<p>Las diez solicitudes usaron un intercambio de claves híbrido entre el navegador y Cloudflare. Cloudflare sirvió ocho archivos desde la caché. Consultó los precios por TLS híbrido y las existencias por TLS clásico.</p>
<div class="ribbon" aria-hidden="true"><div>01</div><div>02</div><div>03</div><div>04</div><div>05</div><div>06</div><div>07</div><div>08</div><div class="hy">09</div><div class="cl">10</div></div><div class="legend"><span><i></i>8 archivos en caché</span><span><i class="hy"></i>1 híbrido · precios</span><span><i class="cl"></i>1 clásico · existencias</span></div>
<div class="choices"><button aria-pressed="false" data-q="10">10%</button><button aria-pressed="false" data-q="50">50%</button><button aria-pressed="false" data-q="100">100%</button></div><div id="answer" role="status"></div></section>


<article><h2 id="percentages">Tres cifras, tres preguntas</h2>
<p>La tienda quiere saber si puede dar por terminada la adopción de criptografía poscuántica (PQC). Queda pendiente el servicio de existencias. Su respuesta llegó por una conexión cifrada que aún usaba un intercambio de claves clásico.</p>
<ul><li><strong>100 % (10/10)</strong> usaron intercambio híbrido entre el navegador y Cloudflare.</li>
<li><strong>50 % (1/2)</strong> de las solicitudes con un grupo identificado en el origen usaron intercambio híbrido. Esta es la cifra para evaluar el origen.</li>
<li><strong>10 % (1/10)</strong> del total usaron una conexión híbrida confirmada con el origen. Esta cifra cambia según la frecuencia con que la caché responde directamente.</li>
</ul>
<p>El 22 de diciembre de 2026, <a href="https://developers.cloudflare.com/changelog/post/2026-12-22-tls-origin-key-exchange-group/">Cloudflare presentó un campo de respuesta</a> que permite comprobar la segunda conexión. El origen es el servidor al que Cloudflare le pide una respuesta. En esta tienda, las API de precios y existencias se alojan en servidores distintos.</p>
</article>

<section class="lab" id="origin-lab"><div class="row"><div class="eyebrow">Simulación en el navegador · Datos ficticios</div><button id="reset">Restablecer</button></div><h2 id="cache-lab">¿Cambia el porcentaje si la caché responde más veces?</h2>
<p>Añada archivos en caché y elija <code>UNK</code> para las existencias. Observe la fracción que aparece debajo del porcentaje del origen. Las conexiones del navegador siguen siendo híbridas. La demo se ejecuta localmente sin enviar solicitudes de red.</p>
<div class="knobs"><label>Archivos servidos desde la caché<select id="hits"><option>0</option><option selected>8</option><option>18</option><option>98</option></select></label><label>API de existencias · datos del origen<select id="stock"></select></label></div><div aria-live="polite" aria-atomic="true"><div class="scores"><div class="score"><div>Navegador → Cloudflare</div><b id="n0"></b><div class="track"><div id="bar0"></div></div><small id="d0"></small></div><div class="score"><div>Origen · grupos conocidos</div><b id="n1"></b><div class="track"><div id="bar1"></div></div><small id="d1"></small></div><div class="score"><div>Origen · total de solicitudes</div><b id="n2"></b><div class="track"><div id="bar2"></div></div><small id="d2"></small></div></div><div id="message"></div></div><table><thead><tr><th>Solicitud</th><th>Campo del origen</th><th>Qué ocurrió</th></tr>
</thead><tbody id="log"></tbody></table>
<p class="small" style="margin:15px 0 0">Las dos últimas cifras cuentan solicitudes con intercambio híbrido confirmado en el origen y usan totales distintos. Varias solicitudes pueden compartir una conexión TLS.</p>
</section>

<article><h2 id="verify-origin">Cómo comprobar su servidor de origen</h2>
<p>Para una prueba autorizada, use un sitio de acceso restringido en un entorno de pruebas. Prepare una ruta sin caché con datos ficticios y un archivo que se pueda guardar en caché. Cualquier persona que reciba una respuesta que cumpla la regla podrá ver los encabezados de prueba.</p>
<ol><li><strong>Limite el alcance.</strong> En Cloudflare, abra Rules → Overview → Create rule → Response Header Transform Rule. Aplique la regla solo al nombre de host de prueba y a las dos rutas autorizadas. Compruebe que su cuenta admite los campos siguientes.</li>
<li><strong>Elija Set dynamic</strong> para cada encabezado. La primera línea de cada par indica el nombre del encabezado. Introduzca la segunda como expresión.</li>
</ol>
<div class="block"><div><b>X-Lab-Client-Group</b><br><code>cf.tls_client_key_exchange_group</code></div><div><b>X-Lab-Origin-Group</b><br><code>cf.tls_origin_key_exchange_group</code></div></div><ol start="3"><li><strong>Compare dos respuestas.</strong> En el panel Red del navegador, examine los encabezados de respuesta de la ruta sin caché. Confirme la solicitud en los registros del servidor. Después, solicite el archivo hasta ver <code>CF-Cache-Status: HIT</code>. Compruebe que aparezca el encabezado del cliente y busque el del origen en cada respuesta.</li>
<li><strong>Documente los resultados.</strong> Para cada host, anote el intervalo de tiempo, la ruta, el estado de la caché, ambos grupos y cuántos valores faltan o se desconocen. Repita la prueba con rutas representativas antes de comunicar un porcentaje.</li>
</ol>
<h2 id="missing-header">Si desaparece el encabezado del origen</h2>
<p><code>X25519MLKEM768</code> combina X25519 con el mecanismo poscuántico ML-KEM-768. <code>X25519</code> por sí solo y <code>P-256</code> son clásicos. <code>UNK</code> indica que Cloudflare usó TLS con el origen, pero no pudo identificar el grupo. Cuente esas solicitudes por separado.</p>
<p>Si el campo del origen está vacío, la regla puede eliminar el encabezado de diagnóstico. Esto puede ocurrir cuando responde la caché. Cloudflare también puede generar la respuesta o comunicarse con el origen por HTTP sin cifrar. Si falta el encabezado en una ruta que debe llegar al origen, revise el filtro de la regla, los cambios posteriores de encabezados y los registros TLS del origen. Si confirma el uso de HTTP en una ruta que exige HTTPS, avise al equipo de seguridad.</p>
<p><strong>Cierre la prueba.</strong> Desactive la regla temporal, restablezca la configuración anterior y compruebe que desaparezcan los encabezados de prueba. Si la API de existencias sigue indicando un grupo clásico, pida al responsable que compruebe si el servidor que termina TLS admite el intercambio híbrido. Repita la prueba sin desactivar la validación de certificados.</p>
<p>Estos campos describen el intercambio de claves. Las firmas de certificados, los datos almacenados y las conexiones posteriores al origen requieren comprobaciones aparte. Si el origen es un balanceador de carga, <a href="https://mallemreseau.com/es/blog/tls-poscuantico-f5-nginx-kubernetes/">siga el recorrido por F5, NGINX y Kubernetes</a>.</p>
<div class="cta"><h2 id="integration-review">¿Qué API revisaría primero?</h2>
<p>Empiece por una ruta que transporte información que su empresa deba mantener en privado durante años. Mallem LLC puede ayudarle a identificar las conexiones y sus responsables y a diseñar una prueba que pueda repetir.</p>
<a href="https://mallemreseau.com/es/servicios/integracion-de-aplicaciones/">Ver servicios de integración de aplicaciones →</a></div><div class="sources"><h3>Documentación de Cloudflare</h3>
<ul><li><a href="https://developers.cloudflare.com/ruleset-engine/rules-language/fields/reference/cf.tls_origin_key_exchange_group/">Valores del grupo de origen, incluidos los vacíos y desconocidos</a></li>
<li><a href="https://developers.cloudflare.com/ruleset-engine/rules-language/fields/reference/cf.tls_client_key_exchange_group/">Grupo de intercambio de claves del cliente</a></li>
<li><a href="https://developers.cloudflare.com/rules/transform/response-header-modification/create-dashboard/">Crear una regla para encabezados de respuesta</a></li>
<li><a href="https://developers.cloudflare.com/rules/transform/response-header-modification/">Valores vacíos y orden de las reglas</a></li>
<li><a href="https://developers.cloudflare.com/cache/concepts/cache-responses/">Estados de la caché</a></li>
<li><a href="https://developers.cloudflare.com/fundamentals/reference/connection-limits/">Reutilización de conexiones</a></li>
<li><a href="https://developers.cloudflare.com/ssl/post-quantum-cryptography/pqc-to-origin/">Intercambio de claves poscuántico con servidores de origen</a></li>
</ul>
</div></article>
`},
}
export function originPage({lang,index,linkTo,category,byline}){
 const story=originCopy[lang]
 return `<article class="post">
 <div class="post-intro"><div class="article-width">
 <a class="article-index" href="${linkTo(index)}">Blog</a>${category(story)}
 <h1>${story.title}</h1><p class="article-deck">${story.lede}</p>${byline(story)}
 <a class="inv-jump" href="#origin-demo">${story.jump} ↓</a>
 </div></div>
 <div class="origin-story">
 <noscript>${lang==='es'?'Active JavaScript para usar la demo.':'Enable JavaScript for the demo.'}</noscript>
 ${story.body}
 </div></article>`
}
