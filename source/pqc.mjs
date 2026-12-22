// Mallem LLC • Each article has its own canonical route and shares the lab snippets.
export const pqc = {
  "en": {
    "title": "Does post-quantum TLS stop at your F5 WAF?",
    "deck": "A browser, an F5 BIG-IP, an NGINX web server and a Kubernetes workload handle one order. Follow the three connections to see where hybrid key exchange ends and how to extend it.",
    "slug": "post-quantum-tls-f5-nginx-kubernetes",
    "topic": "Infrastructure security",
    "category": "PQC",
    "time": "7 min read + lab",
    "jump": "Test the three connections",
    "handoff": "Where does TLS terminate in your application?",
    "hint": "Describe one request path. Leave out hostnames, keys and confidential data."
  },
  "es": {
    "title": "¿Se queda el TLS poscuántico en su WAF de F5?",
    "deck": "Un navegador, F5 BIG-IP, un servidor web NGINX y una aplicación en Kubernetes procesan un solo pedido. Siga las tres conexiones para descubrir dónde termina el intercambio híbrido de claves y cómo extenderlo.",
    "slug": "tls-poscuantico-f5-nginx-kubernetes",
    "topic": "Seguridad de infraestructura",
    "category": "PQC",
    "time": "7 min de lectura y práctica",
    "jump": "Probar las tres conexiones",
    "handoff": "¿Dónde termina TLS en su aplicación?",
    "hint": "Describa el recorrido de una solicitud sin incluir nombres de equipos, claves ni datos confidenciales."
  }
}

// These are display-only, HTML-escaped examples. The demo never runs shell commands.
const examples = {
  lab: String.raw`#!/bin/sh
set -eu
umask 077
lab=$(mktemp -d)
pid=''
cleanup() {
  if [ -n "$pid" ]; then
    kill "$pid" 2&gt;/dev/null || :
    wait "$pid" 2&gt;/dev/null || :
  fi
  rm -f "$lab/leaf.key" "$lab/leaf.pem"
  rmdir "$lab"
}
trap cleanup EXIT
trap 'exit 1' HUP INT TERM
name=orders.apps.svc.cluster.local
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 \
  -noenc -days 1 -subj "/CN=$name" \
  -addext "subjectAltName=DNS:$name" \
  -keyout "$lab/leaf.key" -out "$lab/leaf.pem"
openssl s_server -accept 127.0.0.1:18443 -tls1_3 \
  -cert "$lab/leaf.pem" -key "$lab/leaf.key" \
  -groups X25519MLKEM768:X25519 -quiet -www &amp;
pid=$!
sleep 1
kill -0 "$pid"
for group in X25519MLKEM768 X25519; do
  openssl s_client -connect 127.0.0.1:18443 \
    -servername "$name" -verify_hostname "$name" \
    -CAfile "$lab/leaf.pem" -verify_return_error \
    -tls1_3 -groups "$group" -brief &lt;/dev/null
done`,
  proxy: String.raw`# http
log_format tls_path 'protocol=$ssl_protocol group=$ssl_curve '
                    'rid=$request_id status=$status';

server {
    listen 443 ssl;
    server_name web.example.test;
    ssl_certificate     /tls/web-chain.pem;
    ssl_certificate_key /tls/web.key;
    ssl_protocols TLSv1.3;
    ssl_ecdh_curve auto;
    access_log /var/log/nginx/web-tls.log tls_path;

    location = /order-status {
        proxy_pass https://orders.apps.svc.cluster.local;
        proxy_set_header X-Request-ID $request_id;
        proxy_ssl_protocols TLSv1.3;
        proxy_ssl_server_name on;
        proxy_ssl_name orders.apps.svc.cluster.local;
        proxy_ssl_trusted_certificate /tls/orders-ca.pem;
        proxy_ssl_verify on;
        proxy_ssl_verify_depth 2;

        proxy_ssl_certificate     /tls/web-client-chain.pem;
        proxy_ssl_certificate_key /tls/web-client.key;
        proxy_ssl_conf_command Groups X25519MLKEM768;
    }
}`,
  service: String.raw`apiVersion: v1
kind: Service
metadata:
  name: orders
  namespace: apps
spec:
  type: ClusterIP
  selector:
    app: orders
  ports:
    - name: https
      protocol: TCP
      port: 443
      targetPort: 8443`,
  listener: String.raw`# http
log_format orders_tls 'protocol=$ssl_protocol group=$ssl_curve '
                      'rid=$http_x_request_id status=$status'
                      ' client_cert=$ssl_client_verify';

server {
    listen 8443 ssl;
    server_name orders.apps.svc.cluster.local;
    ssl_certificate     /tls/orders-chain.pem;
    ssl_certificate_key /tls/orders.key;
    ssl_protocols TLSv1.3;
    ssl_ecdh_curve auto;
    ssl_client_certificate /tls/web-client-ca.pem;
    ssl_verify_client on;
    ssl_verify_depth 2;
    access_log /var/log/nginx/orders-tls.log orders_tls;

    location = /order-status {
        default_type text/plain;
        return 200 "ORD-042 / dispatched\n";
    }
    location / { return 404; }
}`,
  policy: String.raw`apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: orders-from-web
  namespace: apps
spec:
  podSelector:
    matchLabels:
      app: orders
  policyTypes: [Ingress]
  ingress:
    - from:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: web
          podSelector:
            matchLabels:
              app: web
      ports:
        - protocol: TCP
          port: 8443`
}

export function pqcPage({lang,index,linkTo,category,byline,integration}){
 const copy=pqc[lang]
 const body=lang==='es' ? `<aside>
<div role="navigation" aria-label="Contenido del artículo"><b>En este artículo</b><a href="#pqc-why">Un pedido, tres conexiones</a><a href="#pqc-lab">Dos conexiones TLS reales</a><a href="#pqc-demo">Probar el simulador</a><a href="#pqc-f5">01 · F5 BIG-IP</a><a href="#pqc-web">02 · NGINX</a><a href="#pqc-pod">03 · Kubernetes</a><a href="#pqc-proof">Verificar y revertir</a><a href="#pqc-sources">Referencias técnicas</a><a href="#pqc-service">Hablar con Mallem</a></div></aside>
<div class="pqc-body">
<section id="pqc-why">
<p class="lead">Un cliente consulta el pedido <strong>ORD-042</strong>. La página indica «enviado». El navegador muestra un intercambio híbrido de claves. ¿Puede su equipo de seguridad confirmar que los datos del pedido tuvieron la misma protección hasta llegar al Pod?</p>
 <p><strong>Solo se ha comprobado la primera conexión.</strong> En esta tienda ficticia, F5 BIG-IP termina TLS para que el firewall de aplicaciones web (WAF) inspeccione la solicitud. BIG-IP abre una segunda conexión con NGINX. NGINX inicia una tercera con la aplicación de pedidos. Cada conexión TLS tiene sus propias claves y puede negociar un grupo distinto.</p>
<div class="checks">
<div><b>Navegador → F5</b><span>El navegador verifica el sitio. El perfil Client SSL de BIG-IP gestiona la negociación entrante.</span></div>
<div><b>F5 → NGINX</b><span>BIG-IP actúa como cliente TLS. Su perfil Server SSL controla la conexión con el servidor web.</span></div>
<div><b>NGINX → Pod de pedidos</b><span>NGINX se conecta a la dirección de un Service. Kubernetes dirige el tráfico a un Pod que debe aceptar TLS.</span></div></div>
<h3>¿Por qué empezar antes de que un ordenador cuántico pueda leer el tráfico?</h3>
 <p>Piense en pedidos ligados al lanzamiento confidencial de un producto. Una comunicación capturada hoy podría seguir siendo valiosa dentro de unos años. Ese es el riesgo de recopilar ahora y descifrar después. Empiece por los datos que deban conservar su confidencialidad durante más tiempo.</p>
 <p>La criptografía poscuántica (PQC) reúne técnicas diseñadas para ese futuro. En TLS 1.3, el grupo híbrido <code>X25519MLKEM768</code> combina X25519, un mecanismo clásico, con ML-KEM-768, un mecanismo poscuántico estandarizado por el NIST. El grupo permite que ambos extremos establezcan un secreto compartido.</p>
<div class="note">
<p><strong>Delimite el alcance.</strong> El intercambio híbrido cubre una conexión. Las firmas de los certificados, la autenticación mutua y los permisos se evalúan por separado. Ambos proxies pueden leer la solicitud donde termina TLS.</p></div></section>
<section><span class="eyebrow">Prueba local reproducible</span>
<h2 id="pqc-lab">Misma versión de TLS y mismo cifrado. ¿Cuál usó PQC?</h2>
<p>Abrimos dos conexiones nuevas al mismo servidor local OpenSSL. Solo cambiamos el grupo que ofrecía el cliente. En ambas se verificó el mismo certificado de servidor. Fíjese en la última línea de cada columna.</p>
<figure>
<div class="compare">
<div class="pqc-line"><b>OpenSSL 3.5.10</b><span>127.0.0.1 &nbsp; / &nbsp; Prueba local</span></div>
<div class="sessions">
<div class="session">
<h3>Conexión A</h3><span>Protocolo y suite de cifrado</span><code>TLSv1.3</code><code>TLS_AES_256_GCM_SHA384</code><span>Firma de la negociación TLS</span><code>ecdsa_secp256r1_sha256</code><span>Intercambio de claves negociado</span><code class="reveal">X25519MLKEM768</code></div>
<div class="session">
<h3>Conexión B</h3><span>Protocolo y suite de cifrado</span><code>TLSv1.3</code><code>TLS_AES_256_GCM_SHA384</code><span>Firma de la negociación TLS</span><code>ecdsa_secp256r1_sha256</code><span>Intercambio de claves negociado</span><code class="reveal">X25519</code></div></div></div>
<figcaption>A usó un grupo híbrido. B usó X25519 clásico. La suite de cifrado por sí sola no permite distinguirlos. Los resultados proceden de procesos OpenSSL locales, independientes de F5, NGINX y Kubernetes.</figcaption></figure>
<details>
<summary>Repetir el experimento en su equipo</summary>
<p>Use un entorno Unix desechable con OpenSSL 3.5 o posterior y el puerto local 18443 libre. Compruebe que <code>openssl list -tls1_3 -tls-groups</code> incluya el grupo híbrido. Guarde el código como <code>compare.sh</code> y ejecute <code>sh compare.sh</code>. El script crea una identidad autofirmada temporal, confía en ella solo en estas pruebas y elimina los archivos al terminar.</p>
<pre tabindex="0" dir="ltr"><code>${examples.lab}</code></pre>
<p>Busque <code>Verification: OK</code> dos veces. Nuestra versión mostró <code>Negotiated TLS1.3 group: X25519MLKEM768</code> en A y <code>Peer Temp Key: X25519, 253 bits</code> en B. Las etiquetas pueden variar. Al cambiar solo <code>-verify_hostname</code> a <code>wrong.test</code>, la verificación falló por un nombre incorrecto.</p></details></section>
<section><span class="eyebrow">Ejemplo interactivo</span>
<h2 id="pqc-demo">¿Puede resolver los dos problemas?</h2>
<p>Empiece con una conexión híbrida en el perímetro, TLS clásico hacia NGINX y HTTP dentro del clúster. ¿Qué corregiría primero? Cambie los resultados y pruebe después tres conexiones híbridas con una verificación de identidad pendiente.</p>
<noscript>Active JavaScript para probar el simulador. El artículo y la práctica de OpenSSL se pueden leer sin él.</noscript>
<div class="panel" hidden id="pqc-panel">
<div class="demohead"><span class="eyebrow">Simulación en el navegador · ORD-042</span>
<button type="button" class="reset" id="pqc-reset">↺ Restablecer</button></div>
<div class="pqc-actions">
<button type="button" id="pqc-unknown">Solo se verificó el navegador</button>
<button type="button" id="pqc-trust">Una identidad sin verificar</button>
<button type="button" id="pqc-target">Objetivo del piloto</button></div>
<div class="route" data-tone="good" id="pqc-route0"><i aria-hidden="true">01</i>
<label for="pqc-hop0">Navegador → F5<small id="pqc-note0"></small></label>
<select id="pqc-hop0">
<option value="hybrid" selected>Híbrido · verificado</option>
<option value="classic">Clásico · verificado</option>
<option value="clear">HTTP · sin cifrar</option>
<option value="trust">Híbrido · sin verificar</option>
<option value="unknown">Desconocido</option></select></div>
<div class="route" data-tone="warn" id="pqc-route1"><i aria-hidden="true">02</i>
<label for="pqc-hop1">F5 → NGINX<small id="pqc-note1"></small></label>
<select id="pqc-hop1">
<option value="hybrid">Híbrido · verificado</option>
<option value="classic" selected>Clásico · verificado</option>
<option value="clear">HTTP · sin cifrar</option>
<option value="trust">Híbrido · sin verificar</option>
<option value="unknown">Desconocido</option></select></div>
<div class="route" data-tone="bad" id="pqc-route2"><i aria-hidden="true">03</i>
<label for="pqc-hop2">NGINX → Pod de pedidos<small id="pqc-note2"></small></label>
<select id="pqc-hop2">
<option value="hybrid">Híbrido · verificado</option>
<option value="classic">Clásico · verificado</option>
<option value="clear" selected>HTTP · sin cifrar</option>
<option value="trust">Híbrido · sin verificar</option>
<option value="unknown">Desconocido</option></select></div>
<label class="pqc-check"><input id="pqc-mtls" type="checkbox" disabled><span>El Pod de pedidos también verifica el certificado de cliente de NGINX (mTLS).</span></label>
 <div aria-live="polite" aria-atomic="true">
<div class="stats">
<div>Intercambios híbridos<span id="pqc-howmany">1 / 3</span></div>
<div>Servidores verificados<span id="pqc-verified">2 / 3</span></div>
<div>Cliente en el tramo 3<span id="pqc-caller">No disponible</span></div></div>
 <div class="advice" id="pqc-advice" data-tone="bad">
<h3 id="pqc-finding">Proteja primero la conexión sin cifrar.</h3>
<p id="pqc-explain"></p><a id="pqc-nextstep" href="#pqc-pod">Revisar el servicio en Kubernetes ↓</a></div></div>
<p class="small">Solo se usan datos ficticios. El simulador no se conecta a la red ni ejecuta pruebas TLS reales. «Verificado» indica que el cliente comprobó la cadena de confianza y el nombre del servidor. Seleccione TLS verificado en el tramo 3 para simular TLS mutuo.</p></div></section>
<section id="pqc-f5"><span class="eyebrow">01 / Perímetro y origen</span>
<h2>Configure ambos lados de F5 BIG-IP</h2>
<p>Use un servidor virtual de pruebas independiente con el perfil HTTP y la política de Advanced WAF previstos. Este diseño supone que BIG-IP termina HTTPS. Si el tráfico TLS pasa sin descifrarse, los puntos de inspección cambian.</p>
<ol>
<li><strong>Compruebe el sistema.</strong> F5 documenta <code>X25519MLKEM768</code> en Client SSL y Server SSL desde BIG-IP 17.5.1. Confirme la compilación, las correcciones, la plataforma y la CPU, incluidas las indicaciones de F5 sobre AVX2. El grupo anterior <code>X25519KYBER768</code> tiene otro identificador.</li>
<li><strong>Prepare los grupos.</strong> Clone los perfiles aprobados y habilite TLS 1.3 en ambos. En <em>Local Traffic → Ciphers → Rules</em>, añada <code>X25519MLKEM768</code> en <em>DH Groups</em>. Incorpore la regla a un Cipher Group de prueba. Revise los grupos, firmas y suites efectivos en Group Audit. Conserve las opciones clásicas aprobadas para clientes externos si la política lo permite.</li>
<li><strong>Asigne los perfiles.</strong> Seleccione el Cipher Group correspondiente en las opciones avanzadas de cada perfil. Asigne Client SSL con el certificado del sitio al servidor virtual de prueba. Asigne Server SSL al grupo de servidores NGINX en el puerto 443. Los perfiles controlan TLS y la política del WAF determina la inspección HTTP.</li>
<li><strong>Verifique el origen.</strong> En Server SSL, exija el certificado del servidor, configure la autoridad emisora de confianza, rechace certificados caducados o no confiables y compruebe la identidad esperada <code>web.example.test</code>. Use el mismo nombre en SNI para seleccionar el servidor. Revise cómo trata los nombres su versión y pruebe un certificado de nombre incorrecto. SNI por sí solo no acredita la identidad.</li></ol>
<div class="note">
<p><strong>Registre dos resultados.</strong> Un cliente público puede negociar un grupo clásico válido. Regístrelo por separado del piloto interno, que es más estricto. Mantenga activa la política del WAF y confirme el resultado de sus pruebas habituales.</p></div></section>
<section><span class="eyebrow">02 / Servidor web</span>
<h2 id="pqc-web">Configure NGINX para verificar el servicio de pedidos</h2>
<p>El proxy web se ejecuta en el espacio de nombres <code>web</code> y BIG-IP puede acceder a él. Usa el DNS del clúster y un puerto exclusivo para TLS. El servicio de pedidos está en <code>apps</code>. El ejemplo supone que el dominio es <code>cluster.local</code> y que no hay malla de servicios ni otra puerta de enlace.</p>
<p>Revise <code>nginx -V</code> y confirme qué biblioteca usa el proceso en ejecución. Utilice una versión de NGINX con soporte, OpenSSL 3.5 o posterior y una política que permita el grupo. NGINX 1.27.5 y versiones posteriores muestran el nombre en <code>$ssl_curve</code>. El comando OpenSSL del sistema puede usar otra biblioteca.</p>
<p>En la entrada, <code>ssl_ecdh_curve auto</code> usa los grupos de la biblioteca. En la salida, use HTTPS y active explícitamente SNI y la verificación del servidor. En NGINX, <code>proxy_ssl_verify</code> y <code>proxy_ssl_server_name</code> tienen el valor predeterminado <code>off</code>.</p>
<h3>Piloto aislado de NGINX</h3>
<p>Use este ejemplo en el contexto <code>http</code> de una instancia de pruebas independiente. Sustituya los nombres y rutas. Emita certificados distintos para servidor y cliente. Incluya <code>web.example.test</code> en los nombres alternativos (SAN) del certificado web y el nombre DNS completo del Service en el certificado de pedidos. Monte las claves en modo de solo lectura y limite el acceso a la aplicación correspondiente.</p>
<pre tabindex="0" dir="ltr"><code>${examples.proxy}</code></pre>
<div class="note">
<p><strong>La última línea de location es deliberadamente estricta.</strong> Solo la conexión de prueba hacia pedidos exige el grupo híbrido. Si el destino no lo admite, la conexión fallará. Ejecute <code>nginx -t</code> con los archivos montados y verifique una solicitud nueva antes de mover tráfico. Una configuración válida por sí sola no confirma el grupo.</p></div></section>
<section><span class="eyebrow">03 / Servicios de Kubernetes</span>
<h2 id="pqc-pod">Siga el puerto 443 hasta el Pod</h2>
<p>El Service <code>orders</code> dirige el puerto TCP 443 al 8443 de un Pod seleccionado. El nombre <code>https</code> por sí solo no activa TLS. Primero configure el servidor TLS y después dirija hacia él el tráfico de prueba.</p>
<pre tabindex="0" dir="ltr"><code>${examples.service}</code></pre>
<p>En este piloto, NGINX se ejecuta en el Pod de pedidos y devuelve un estado ficticio. Con TLS mutuo (mTLS), el proxy web verifica al servicio de pedidos y este verifica al cliente web. Use una autoridad de prueba dedicada a ese cliente. Una autoridad compartida puede aceptar otros clientes. Aplique una política de autorización que determine qué aplicación puede consultar pedidos.</p>
<details>
<summary>Servidor del Pod · mTLS en 8443 en otro contexto http de NGINX</summary>
<pre tabindex="0" dir="ltr"><code>${examples.listener}</code></pre></details>
<p>Limite la entrada a los Pods con la etiqueta <code>app: web</code> del espacio de nombres <code>web</code>. El complemento de red debe aplicar NetworkPolicy. Revise las demás políticas porque sus permisos se suman. Compruebe las sondas de salud y las reglas de salida vigentes, incluido DNS, antes de activar la restricción.</p>
<details>
<summary>NetworkPolicy · permitir los Pods web por TCP 8443</summary>
<pre tabindex="0" dir="ltr"><code>${examples.policy}</code></pre></details>
<div class="note">
<p><strong>¿La arquitectura es distinta?</strong> Un servidor web externo puede necesitar una puerta de enlace privada para llegar al clúster. Cuente todos los puntos adicionales donde termina TLS. Si una malla gestiona mTLS, identifique los extremos reales y compruebe sus grupos. El indicador de mTLS por sí solo no acredita un intercambio híbrido.</p></div></section>
<section><span class="eyebrow">Verificación y recuperación</span>
<h2 id="pqc-proof">¿Qué pruebas presentaría en una revisión?</h2>
<p>Envíe una solicitud ficticia <code>GET /order-status</code> a través del servidor virtual de prueba. Use negociaciones completas nuevas en los tres tramos. Una solicitud del navegador puede reutilizar conexiones. Aísle el grupo de pruebas. Compare la hora en F5 y el registro web. NGINX genera un ID, sustituye el encabezado <code>X-Request-ID</code> entrante y lo envía al Pod. Busque el mismo <code>rid</code> en ambos registros.</p>
<div class="checks">
<div><b>En el perímetro</b><span>Registre el grupo negociado y el resultado de la validación del certificado en el navegador o cliente. Compruebe que la política prevista del WAF inspeccionó la solicitud.</span></div>
<div><b>En el proxy web</b><span>Consulte <code>web-tls.log</code> para conocer el grupo de F5 → NGINX. Compruebe la autenticación del origen en BIG-IP. Un certificado de prueba con otro nombre debe detener la solicitud.</span></div>
<div><b>En el Pod</b><span>Revise en <code>orders-tls.log</code> el tercer grupo, <code>client_cert=SUCCESS</code> y el estado 200. Una solicitud sin certificado de cliente de confianza no debe recibir datos del pedido.</span></div></div>
<p><strong>Un error frecuente al leer los registros.</strong> El valor de <code>$ssl_curve</code> del proxy web describe la conexión entrante desde BIG-IP. Consulte el Pod receptor para conocer el siguiente tramo. Una prueba directa de OpenSSL contra el Pod solo describe a ese cliente de prueba. Para medir la adopción, observe también a los clientes habituales con su configuración normal.</p>
<p>En otra prueba local de mTLS con OpenSSL, el cliente de confianza recibió HTTP 200. Sin certificado de cliente, el servidor respondió con una alerta de certificado obligatorio. El proxy puede mostrar otro error. El criterio de aceptación es que la respuesta protegida siga inaccesible.</p>
<h3>Cuándo pausar o revertir</h3>
<p>Compare errores de negociación, respuestas HTTP 5xx, CPU y latencia p95 con la ruta actual a una carga similar. Compruebe compatibilidad, renovación de certificados y un reinicio planificado del Pod. Acuerde los límites con el responsable del servicio antes de enviar tráfico real.</p>
<p>Si falla una prueba, detenga el piloto. En el primer tramo afectado revise DNS, el puerto del Service, los nombres, la cadena de confianza y los grupos comunes. Restaure la última configuración aprobada con autenticación y repita las pruebas positivas y negativas. Si no existe, mantenga la ruta aislada. No desactive la verificación para eliminar un error 502.</p></section>
<section id="pqc-service" class="offer">
<h2>¿Dónde pierde visibilidad su equipo?</h2>
<p>Traiga el esquema de una ruta de aplicación y los equipos responsables de cada conexión. Mallem LLC puede ayudarle a localizar dónde termina TLS, definir las pruebas de cada tramo y planificar un piloto controlado. Para empezar basta un diagrama sin información confidencial.</p><a class="btn" href="${linkTo(integration)}">Ver integración de aplicaciones →</a></section>
<section>
<h2 id="pqc-sources">Referencias técnicas</h2>
<ul class="references">
<li><b>NIST · IETF</b><br><a href="https://www.nist.gov/cybersecurity-and-privacy/what-post-quantum-cryptography" target="_blank" rel="noopener noreferrer">Por qué importa la PQC</a> · <a href="https://csrc.nist.gov/pubs/fips/203/final" target="_blank" rel="noopener noreferrer">FIPS 203 / ML-KEM</a> · <a href="https://www.rfc-editor.org/rfc/rfc10024.html" target="_blank" rel="noopener noreferrer">RFC 10024 / grupos híbridos en TLS 1.3</a> · <a href="https://www.rfc-editor.org/rfc/rfc8446.html#section-4.1.2" target="_blank" rel="noopener noreferrer">RFC 8446 / ClientHello</a></li>
<li><b>F5 BIG-IP</b><br><a href="https://techdocs.f5.com/en-us/bigip-21-1-0/big-ip-system-ssl-administration/integrating-pqc-on-the-client-side.html" target="_blank" rel="noopener noreferrer">PQC en los dos perfiles SSL</a> · <a href="https://clouddocs.f5.com/cli/tmsh-reference/latest/modules/ltm/ltm_profile_server-ssl.html" target="_blank" rel="noopener noreferrer">Server SSL</a> · <a href="https://techdocs.f5.com/en-us/bigip-21-1-0/big-ip-asm-implementations/preventing-session-hijacking-and-tracking-user-sessions.html" target="_blank" rel="noopener noreferrer">Servidores virtuales HTTPS</a> · <a href="https://techdocs.f5.com/kb/en-us/products/big-ip_ltm/releasenotes/related/relnote-supplement-bigip-21-1-0-4.html" target="_blank" rel="noopener noreferrer">Notas de versión / AVX2</a></li>
<li><b>NGINX</b><br><a href="https://blog.nginx.org/blog/future-proof-your-tls-adopting-post-quantum-cryptography-today-with-nginx" target="_blank" rel="noopener noreferrer">TLS híbrido y registros</a> · <a href="https://nginx.org/en/docs/http/ngx_http_ssl_module.html" target="_blank" rel="noopener noreferrer">Servidor TLS</a> · <a href="https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_ssl_verify" target="_blank" rel="noopener noreferrer">Verificación del servidor de destino</a> · <a href="https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_ssl_conf_command" target="_blank" rel="noopener noreferrer">proxy_ssl_conf_command</a> · <a href="https://nginx.org/en/docs/http/ngx_http_core_module.html#var_request_id" target="_blank" rel="noopener noreferrer">$request_id</a></li>
<li><b>Kubernetes · Istio</b><br><a href="https://kubernetes.io/docs/concepts/services-networking/service/" target="_blank" rel="noopener noreferrer">Service</a> · <a href="https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/" target="_blank" rel="noopener noreferrer">DNS</a> · <a href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener noreferrer">NetworkPolicy</a> · <a href="https://kubernetes.io/docs/concepts/security/secrets-good-practices/" target="_blank" rel="noopener noreferrer">Secrets</a> · <a href="https://istio.io/latest/docs/concepts/security/" target="_blank" rel="noopener noreferrer">Identidad en la malla</a></li>
<li><b>OpenSSL 3.5</b><br><a href="https://docs.openssl.org/3.5/man3/SSL_CONF_cmd/" target="_blank" rel="noopener noreferrer">Groups</a> · <a href="https://docs.openssl.org/3.5/man1/openssl-list/" target="_blank" rel="noopener noreferrer">list</a> · <a href="https://docs.openssl.org/3.5/man1/openssl-req/" target="_blank" rel="noopener noreferrer">req</a> · <a href="https://docs.openssl.org/3.5/man1/openssl-s_server/" target="_blank" rel="noopener noreferrer">s_server</a> · <a href="https://docs.openssl.org/3.5/man1/openssl-s_client/" target="_blank" rel="noopener noreferrer">s_client</a></li></ul></section></div>` : `<aside>
<div role="navigation" aria-label="Article contents"><b>In this article</b><a href="#pqc-why">One order, three connections</a><a href="#pqc-lab">Two real TLS handshakes</a><a href="#pqc-demo">Try the simulation</a><a href="#pqc-f5">01 · F5 BIG-IP</a><a href="#pqc-web">02 · NGINX</a><a href="#pqc-pod">03 · Kubernetes</a><a href="#pqc-proof">Verify and roll back</a><a href="#pqc-sources">Technical references</a><a href="#pqc-service">Talk to Mallem</a></div></aside>
<div class="pqc-body">
<section id="pqc-why">
<p class="lead">A customer checks order <strong>ORD-042</strong>. The page says “dispatched.” The browser reports a hybrid key exchange. Can your security team say that the order details had the same protection all the way to the Pod?</p>
 <p><strong>Only the first connection has been checked.</strong> In this fictional store, F5 BIG-IP terminates TLS so its web application firewall (WAF) can inspect the request. BIG-IP opens a second connection to NGINX. NGINX makes a third connection to the orders application. Each TLS connection has its own keys and can negotiate a different group.</p>
<div class="checks">
<div><b>Browser → F5</b><span>The browser verifies the site. BIG-IP’s Client SSL profile handles the incoming handshake.</span></div>
<div><b>F5 → NGINX</b><span>BIG-IP becomes the TLS client. Its Server SSL profile controls the connection to the web server.</span></div>
<div><b>NGINX → orders Pod</b><span>NGINX connects to a Service address. Kubernetes routes the traffic to a Pod whose listener must speak TLS.</span></div></div>
<h3>Why start before a quantum computer can read the traffic?</h3>
 <p>Consider orders tied to a confidential product launch. A captured exchange could still be valuable years later. This is the “harvest now, decrypt later” concern. Start with data that needs to stay private the longest.</p>
 <p>Post-quantum cryptography (PQC) is a family of techniques designed for that future. In TLS 1.3, the hybrid group <code>X25519MLKEM768</code> combines traditional X25519 with ML-KEM-768, a post-quantum mechanism standardized by NIST. The group helps the two peers establish a shared secret.</p>
<div class="note">
<p><strong>Keep the claim precise.</strong> Hybrid key exchange covers one connection. Certificate signatures, mutual authentication and application permissions are separate decisions. Both proxies can read the request where they terminate TLS.</p></div></section>
<section><span class="eyebrow">Reproducible local test</span>
<h2 id="pqc-lab">Same TLS version. Same cipher. Which one used PQC?</h2>
<p>We opened two fresh connections to the same local OpenSSL server and changed just the group offered by the client. Both verified the same server certificate. Read the last line in each column.</p>
<figure>
<div class="compare">
<div class="pqc-line"><b>OpenSSL 3.5.10</b><span>127.0.0.1 &nbsp; / &nbsp; Local test</span></div>
<div class="sessions">
<div class="session">
<h3>Connection A</h3><span>Protocol and cipher suite</span><code>TLSv1.3</code><code>TLS_AES_256_GCM_SHA384</code><span>TLS handshake signature</span><code>ecdsa_secp256r1_sha256</code><span>Negotiated key exchange</span><code class="reveal">X25519MLKEM768</code></div>
<div class="session">
<h3>Connection B</h3><span>Protocol and cipher suite</span><code>TLSv1.3</code><code>TLS_AES_256_GCM_SHA384</code><span>TLS handshake signature</span><code>ecdsa_secp256r1_sha256</code><span>Negotiated key exchange</span><code class="reveal">X25519</code></div></div></div>
<figcaption>A used a hybrid group. B used classical X25519. The TLS cipher suite alone cannot distinguish them. These results came from local OpenSSL processes, independent of F5, NGINX and Kubernetes.</figcaption></figure>
<details>
<summary>Run the same experiment on your computer</summary>
<p>Use a disposable Unix-like lab with OpenSSL 3.5 or later and an unused local port 18443. Confirm <code>openssl list -tls1_3 -tls-groups</code> includes the hybrid group. Save the following as <code>compare.sh</code> and run <code>sh compare.sh</code>. The script creates a temporary, self-signed test identity, trusts it for these checks only and removes the test files on exit.</p>
<pre tabindex="0" dir="ltr"><code>${examples.lab}</code></pre>
<p>Look for <code>Verification: OK</code> twice. Our build printed <code>Negotiated TLS1.3 group: X25519MLKEM768</code> for A and <code>Peer Temp Key: X25519, 253 bits</code> for B. Output labels can vary. Changing only <code>-verify_hostname</code> to <code>wrong.test</code> produced a hostname mismatch.</p></details></section>
<section><span class="eyebrow">Interactive example</span>
<h2 id="pqc-demo">Can you close the two gaps?</h2>
<p>Start with a hybrid connection at the edge, conventional TLS to NGINX and HTTP inside the cluster. Which problem would you fix first? Change the observed results below, then try three hybrid connections with one identity check missing.</p>
<noscript>Enable JavaScript to try the simulator. The article and OpenSSL lab are available without it.</noscript>
<div class="panel" hidden id="pqc-panel">
<div class="demohead"><span class="eyebrow">Browser simulation · ORD-042</span>
<button type="button" class="reset" id="pqc-reset">↺ Reset</button></div>
<div class="pqc-actions">
<button type="button" id="pqc-unknown">Only the browser checked</button>
<button type="button" id="pqc-trust">One identity unchecked</button>
<button type="button" id="pqc-target">Pilot target</button></div>
<div class="route" data-tone="good" id="pqc-route0"><i aria-hidden="true">01</i>
<label for="pqc-hop0">Browser → F5<small id="pqc-note0"></small></label>
<select id="pqc-hop0">
<option value="hybrid" selected>Hybrid · verified</option>
<option value="classic">Classical · verified</option>
<option value="clear">HTTP · plaintext</option>
<option value="trust">Hybrid · unchecked</option>
<option value="unknown">Unknown</option></select></div>
<div class="route" data-tone="warn" id="pqc-route1"><i aria-hidden="true">02</i>
<label for="pqc-hop1">F5 → NGINX<small id="pqc-note1"></small></label>
<select id="pqc-hop1">
<option value="hybrid">Hybrid · verified</option>
<option value="classic" selected>Classical · verified</option>
<option value="clear">HTTP · plaintext</option>
<option value="trust">Hybrid · unchecked</option>
<option value="unknown">Unknown</option></select></div>
<div class="route" data-tone="bad" id="pqc-route2"><i aria-hidden="true">03</i>
<label for="pqc-hop2">NGINX → orders Pod<small id="pqc-note2"></small></label>
<select id="pqc-hop2">
<option value="hybrid">Hybrid · verified</option>
<option value="classic">Classical · verified</option>
<option value="clear" selected>HTTP · plaintext</option>
<option value="trust">Hybrid · unchecked</option>
<option value="unknown">Unknown</option></select></div>
<label class="pqc-check"><input id="pqc-mtls" type="checkbox" disabled><span>The orders Pod also verifies the NGINX client certificate (mTLS).</span></label>
 <div aria-live="polite" aria-atomic="true">
<div class="stats">
<div>Hybrid exchanges<span id="pqc-howmany">1 / 3</span></div>
<div>Verified servers<span id="pqc-verified">2 / 3</span></div>
<div>Client on hop 3<span id="pqc-caller">Unavailable</span></div></div>
 <div class="advice" id="pqc-advice" data-tone="bad">
<h3 id="pqc-finding">Protect the plaintext connection first.</h3>
<p id="pqc-explain"></p><a id="pqc-nextstep" href="#pqc-pod">Review the Kubernetes listener ↓</a></div></div>
<p class="small">Fictional evidence only. No network requests or live TLS tests. “Verified” means the client checked the server’s trust chain and expected name. Select a verified TLS option on hop 3 to model mutual TLS.</p></div></section>
<section id="pqc-f5"><span class="eyebrow">01 / Edge and origin</span>
<h2>Set up both sides of F5 BIG-IP</h2>
<p>Use a separate staging virtual server with the intended HTTP profile and Advanced WAF policy. This design assumes BIG-IP terminates HTTPS. A TLS passthrough design has different inspection points.</p>
<ol>
<li><strong>Check the system first.</strong> F5 documents <code>X25519MLKEM768</code> on Client SSL and Server SSL from BIG-IP 17.5.1. Confirm the exact build, current fixes, platform and CPU support, including F5’s AVX2 guidance. Treat the earlier <code>X25519KYBER768</code> group as a different identifier.</li>
<li><strong>Prepare the groups.</strong> Clone the approved profiles and allow TLS 1.3 on each. In <em>Local Traffic → Ciphers → Rules</em>, add <code>X25519MLKEM768</code> under <em>DH Groups</em>. Add the rule to a test Cipher Group. Review Group Audit for the effective groups, signature algorithms and suites. Keep approved classical options for public compatibility if policy permits.</li>
<li><strong>Bind each profile.</strong> Select the intended Cipher Group in the advanced settings of each profile. Attach Client SSL with the public site certificate to the test virtual server. Attach Server SSL for the pool of NGINX servers on port 443. These profiles govern TLS. The WAF policy governs HTTP inspection.</li>
<li><strong>Verify the origin.</strong> In Server SSL, require the peer certificate, trust the issuing CA, reject expired or untrusted certificates and enforce the expected identity <code>web.example.test</code>. Set the matching SNI name for server selection. Check how your release handles certificate names and test a wrong-name certificate. SNI alone proves nothing about identity.</li></ol>
<div class="note">
<p><strong>Record two outcomes.</strong> A public client may legitimately negotiate a classical group. Track that separately from the stricter internal pilot. Keep the WAF policy active and confirm that its normal test cases still behave as expected.</p></div></section>
<section><span class="eyebrow">02 / Web server</span>
<h2 id="pqc-web">Make NGINX verify the orders service</h2>
<p>The web proxy runs in the <code>web</code> namespace, reachable from BIG-IP. It uses cluster DNS and a dedicated TLS listener. The order service is in <code>apps</code>. This example assumes the cluster domain is <code>cluster.local</code> and there is no service mesh or extra gateway.</p>
<p>Check <code>nginx -V</code> for the TLS build and confirm the library loaded at runtime. Use a supported NGINX release with OpenSSL 3.5 or later and a policy that permits the group. NGINX 1.27.5 or later can display its name in <code>$ssl_curve</code>. An OpenSSL command on the host may use a different library.</p>
<p>On the incoming side, <code>ssl_ecdh_curve auto</code> follows the library’s available groups. On the outgoing side, use HTTPS and explicitly enable both SNI and server verification. NGINX defaults <code>proxy_ssl_verify</code> and <code>proxy_ssl_server_name</code> to <code>off</code>.</p>
<h3>An isolated NGINX pilot</h3>
<p>Place this example in the <code>http</code> context of a dedicated test instance. Replace the names and paths. Issue distinct server and client certificates. Match the web certificate to <code>web.example.test</code> and the orders certificate to the full Service DNS name in its subject alternative names (SANs). Mount keys read-only with access limited to the intended workload.</p>
<pre tabindex="0" dir="ltr"><code>${examples.proxy}</code></pre>
<div class="note">
<p><strong>The last line inside the location is deliberately strict.</strong> Only the test connection to orders requires the hybrid group. A peer that cannot negotiate it will fail. Run <code>nginx -t</code> with the real mounted files and verify a fresh request before shifting traffic. A valid configuration alone cannot confirm the group.</p></div></section>
<section><span class="eyebrow">03 / Kubernetes services</span>
<h2 id="pqc-pod">Follow port 443 to the Pod</h2>
<p>The <code>orders</code> Service routes TCP port 443 to port 8443 on a matching Pod. Naming the port <code>https</code> does not start TLS. Deploy the TLS listener first, then route the test traffic to it.</p>
<pre tabindex="0" dir="ltr"><code>${examples.service}</code></pre>
<p>For this pilot, an NGINX listener in the orders Pod returns a fictional status. Mutual TLS (mTLS) means NGINX verifies orders and orders verifies the web client. Use a dedicated test issuing CA for that client. A shared CA may also trust other callers. Enforce which workload may read orders through an authorization policy.</p>
<details>
<summary>Pod listener · mTLS on 8443 in a separate NGINX http context</summary>
<pre tabindex="0" dir="ltr"><code>${examples.listener}</code></pre></details>
<p>Limit ingress to Pods labeled <code>app: web</code> in the <code>web</code> namespace. This requires a network plugin that enforces NetworkPolicy. Review other policies because allowed traffic is additive. Confirm health checks and any existing egress rules, including DNS, before enabling the restriction.</p>
<details>
<summary>NetworkPolicy · allow the web Pods on TCP 8443</summary>
<pre tabindex="0" dir="ltr"><code>${examples.policy}</code></pre></details>
<div class="note">
<p><strong>Different topology?</strong> An external web server may need a private gateway to reach the cluster. Count any additional TLS terminations. If a mesh owns mTLS, identify the actual TLS peers and check their supported groups. A mesh’s mTLS indicator alone cannot establish hybrid exchange.</p></div></section>
<section><span class="eyebrow">Verification and recovery</span>
<h2 id="pqc-proof">What would you show a reviewer?</h2>
<p>Send one synthetic <code>GET /order-status</code> through the test virtual server. Use fresh full handshakes on all three connections. A new browser request may reuse pooled connections. Use an isolated pool. Match the test time at F5 to the web log. NGINX generates an ID, replaces the incoming <code>X-Request-ID</code> and passes it to the Pod. Compare the two log entries with the same <code>rid</code>.</p>
<div class="checks">
<div><b>At the edge</b><span>Record the actual browser or test client’s negotiated group and certificate result. Check that the intended WAF policy inspected the request.</span></div>
<div><b>At the web proxy</b><span>Read <code>web-tls.log</code> for the F5 → NGINX group. Verify origin authentication on BIG-IP. A wrong-name test certificate must stop the request.</span></div>
<div><b>At the Pod</b><span>Read <code>orders-tls.log</code> for the third group, <code>client_cert=SUCCESS</code> and status 200. A request without the trusted client certificate must receive no order data.</span></div></div>
<p><strong>The common logging mistake.</strong> The web proxy’s <code>$ssl_curve</code> describes its incoming connection from BIG-IP. Look at the receiving Pod for the next connection. A direct OpenSSL test to the Pod describes that test client only. To measure adoption, also observe normal clients with their usual settings.</p>
<p>In a separate local OpenSSL mTLS test, the trusted test client received HTTP 200. With no client certificate, the server returned a certificate-required alert. A proxy may surface a different error. The acceptance criterion is that the protected response stays unavailable.</p>
<h3>When to pause or roll back</h3>
<p>Compare handshake failures, HTTP 5xx responses, CPU and p95 latency with the existing route at comparable load. Check client compatibility, certificate renewal and a planned Pod restart. Agree on stop conditions with the service owner before sending real traffic.</p>
<p>If a check fails, stop the pilot. Check the first failing connection for DNS, the Service port, certificate names, trust chain and group overlap. Restore the last approved, authenticated configuration and rerun positive and negative checks. If none exists, keep the route isolated. Never turn off verification to clear a 502.</p></section>
<section id="pqc-service" class="offer">
<h2>Where does your team lose visibility?</h2>
<p>Bring one application route and the names of the teams that own each connection. Mallem LLC can help map TLS termination points, define the evidence for each handoff and plan a controlled pilot. A sanitized diagram is enough to start.</p><a class="btn" href="${linkTo(integration)}">Explore application integration →</a></section>
<section>
<h2 id="pqc-sources">Technical references</h2>
<ul class="references">
<li><b>NIST · IETF</b><br><a href="https://www.nist.gov/cybersecurity-and-privacy/what-post-quantum-cryptography" target="_blank" rel="noopener noreferrer">Why PQC matters</a> · <a href="https://csrc.nist.gov/pubs/fips/203/final" target="_blank" rel="noopener noreferrer">FIPS 203 / ML-KEM</a> · <a href="https://www.rfc-editor.org/rfc/rfc10024.html" target="_blank" rel="noopener noreferrer">RFC 10024 / TLS 1.3 hybrid groups</a> · <a href="https://www.rfc-editor.org/rfc/rfc8446.html#section-4.1.2" target="_blank" rel="noopener noreferrer">RFC 8446 / ClientHello</a></li>
<li><b>F5 BIG-IP</b><br><a href="https://techdocs.f5.com/en-us/bigip-21-1-0/big-ip-system-ssl-administration/integrating-pqc-on-the-client-side.html" target="_blank" rel="noopener noreferrer">PQC on both SSL profiles</a> · <a href="https://clouddocs.f5.com/cli/tmsh-reference/latest/modules/ltm/ltm_profile_server-ssl.html" target="_blank" rel="noopener noreferrer">Server SSL</a> · <a href="https://techdocs.f5.com/en-us/bigip-21-1-0/big-ip-asm-implementations/preventing-session-hijacking-and-tracking-user-sessions.html" target="_blank" rel="noopener noreferrer">HTTPS virtual servers</a> · <a href="https://techdocs.f5.com/kb/en-us/products/big-ip_ltm/releasenotes/related/relnote-supplement-bigip-21-1-0-4.html" target="_blank" rel="noopener noreferrer">Release notes / AVX2</a></li>
<li><b>NGINX</b><br><a href="https://blog.nginx.org/blog/future-proof-your-tls-adopting-post-quantum-cryptography-today-with-nginx" target="_blank" rel="noopener noreferrer">Hybrid TLS and logging</a> · <a href="https://nginx.org/en/docs/http/ngx_http_ssl_module.html" target="_blank" rel="noopener noreferrer">TLS listener</a> · <a href="https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_ssl_verify" target="_blank" rel="noopener noreferrer">Upstream verification</a> · <a href="https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_ssl_conf_command" target="_blank" rel="noopener noreferrer">proxy_ssl_conf_command</a> · <a href="https://nginx.org/en/docs/http/ngx_http_core_module.html#var_request_id" target="_blank" rel="noopener noreferrer">$request_id</a></li>
<li><b>Kubernetes · Istio</b><br><a href="https://kubernetes.io/docs/concepts/services-networking/service/" target="_blank" rel="noopener noreferrer">Service</a> · <a href="https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/" target="_blank" rel="noopener noreferrer">DNS</a> · <a href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener noreferrer">NetworkPolicy</a> · <a href="https://kubernetes.io/docs/concepts/security/secrets-good-practices/" target="_blank" rel="noopener noreferrer">Secrets</a> · <a href="https://istio.io/latest/docs/concepts/security/" target="_blank" rel="noopener noreferrer">Mesh identity</a></li>
<li><b>OpenSSL 3.5</b><br><a href="https://docs.openssl.org/3.5/man3/SSL_CONF_cmd/" target="_blank" rel="noopener noreferrer">Groups</a> · <a href="https://docs.openssl.org/3.5/man1/openssl-list/" target="_blank" rel="noopener noreferrer">list</a> · <a href="https://docs.openssl.org/3.5/man1/openssl-req/" target="_blank" rel="noopener noreferrer">req</a> · <a href="https://docs.openssl.org/3.5/man1/openssl-s_server/" target="_blank" rel="noopener noreferrer">s_server</a> · <a href="https://docs.openssl.org/3.5/man1/openssl-s_client/" target="_blank" rel="noopener noreferrer">s_client</a></li></ul></section></div>`
 return `<article class="post pqc-post">
 <div class="post-intro"><div class="article-width">
  <a class="article-index" href="${linkTo(index)}">Blog</a>${category(copy)}
  <h1>${copy.title}</h1><p class="article-deck">${copy.deck}</p>${byline(copy)}
  <div class="pqc-jumps"><a href="#pqc-demo" class="btn">${copy.jump} ↓</a>
  <a class="study-link" href="#pqc-lab">${lang==='es'?'Ver los resultados de OpenSSL':'See the OpenSSL results'}</a></div>
 </div></div>
 <div class="article-width read-layout">${body}</div>
 </article>`
}
