(function(){
'use strict';
const get=id=>document.getElementById(id);
const lang=document.documentElement.lang;
const id=n=>get('pqc-'+n);
const languages=['#nav','footer'].map(area=>document.querySelector(area+' a[hreflang]'))
  .filter(Boolean).map(link=>[link,link.getAttribute('href').split('#')[0].replace(/index\.html$/, '')]);
const keys=['hybrid','classic','clear','trust','unknown'];
const initial=['hybrid','classic','clear',false];
const plans={reset:initial,unknown:['hybrid','unknown','unknown',false],trust:['hybrid','hybrid','trust',false],target:['hybrid','hybrid','hybrid',true]};
const order=['clear','trust','unknown','classic','hybrid'];
const color={clear:'bad',trust:'bad',unknown:'muted',classic:'warn',hybrid:'good'};
function assess(state){
  const hops=state.slice(0,3);
  const hybrid=hops.filter(h=>h==='hybrid'||h==='trust').length;
  const verified=hops.filter(h=>h==='hybrid'||h==='classic').length;
  const mutual=state[3]&&['classic','hybrid'].includes(hops[2]);
  const first=order.find(c=>hops.includes(c));
  const problem=first==='hybrid'?(mutual?'ready':'mutual'):first;
  return {hybrid,verified,mutual,problem,next:first==='hybrid'?2:hops.indexOf(first)};
}
const strings={
  en:{
    names:['Browser → F5','F5 → NGINX','NGINX → orders Pod'],
    labels:{clear:'Plain HTTP',trust:'Hybrid · identity unchecked',unknown:'Evidence missing',classic:'TLS 1.3 · X25519',hybrid:'TLS 1.3 · X25519MLKEM768'},
    titles:{clear:'Protect the plaintext connection first.',trust:'The key exchange is hybrid. Who answered?',unknown:'Only claim what you can verify.',classic:'This connection still uses X25519 alone.',mutual:'The server has an identity. Check the caller.',ready:'This example meets the pilot criteria.'},
    why:{clear:'Enable TLS and verify the destination before tuning key exchange.',trust:'Require a trusted certificate and the expected server name. Confirm that a name mismatch stops the request.',unknown:'Capture the negotiated group and the identity check on a fresh connection.',classic:'Check the groups offered by both peers. Retest the actual route after a change.',mutual:'For this internal route, configure the orders Pod to require and verify the NGINX client certificate.',ready:'All three connections use hybrid exchange with verified servers. The Pod also verifies the caller. Check authorization, WAF behavior and performance separately.'},
    action:['Review F5 Client SSL','Review Server SSL and NGINX','Review the Kubernetes listener'],
    final:'Run the acceptance checks', yes:'Verified',no:'Unconfirmed',na:'Unavailable'
  },
  es:{
    names:['Navegador → F5','F5 → NGINX','NGINX → Pod de pedidos'],
    labels:{clear:'HTTP sin cifrar',trust:'Híbrido · identidad sin verificar',unknown:'Faltan pruebas',classic:'TLS 1.3 · X25519',hybrid:'TLS 1.3 · X25519MLKEM768'},
    titles:{clear:'Proteja primero la conexión sin cifrar.',trust:'El intercambio es híbrido. ¿Quién respondió?',unknown:'Afirme solo lo que pueda verificar.',classic:'Esta conexión aún usa solo X25519.',mutual:'El servidor tiene identidad. Compruebe la del cliente.',ready:'El ejemplo cumple los criterios de la prueba piloto.'},
    why:{clear:'Active TLS y verifique el destino antes de ajustar el intercambio de claves.',trust:'Exija un certificado de confianza y el nombre de servidor esperado. Verifique que un nombre incorrecto detenga la solicitud.',unknown:'Registre el grupo negociado y la verificación de identidad en una conexión nueva.',classic:'Compruebe los grupos de ambos extremos. Tras el cambio, vuelva a probar la ruta real.',mutual:'Para esta ruta interna, configure el Pod de pedidos para exigir y verificar el certificado de cliente de NGINX.',ready:'Las tres conexiones usan intercambio híbrido y verifican los servidores. El Pod también verifica al cliente. Evalúe aparte la autorización, el WAF y el rendimiento.'},
    action:['Revisar Client SSL de F5','Revisar Server SSL y NGINX','Revisar el servicio en Kubernetes'],
    final:'Ver las pruebas de aceptación', yes:'Verificado',no:'Sin confirmar',na:'No disponible'
  }
};
let state=initial.slice();
function render(){
  const allowed=['classic','hybrid'].includes(state[2]);
  if(!allowed)state[3]=false;
  const x=assess(state);
  const w=strings[lang];
  for(let i=0;i<3;i++){
    id('hop'+i).value=state[i];
    id('route'+i).dataset.tone=color[state[i]];
    id('note'+i).textContent=w.labels[state[i]];
  }
  id('mtls').disabled=!allowed;
  id('mtls').checked=state[3];
  id('howmany').textContent=x.hybrid+' / 3';
  id('verified').textContent=x.verified+' / 3';
  id('caller').textContent=allowed?(x.mutual?w.yes:w.no):w.na;
  id('finding').textContent=w.titles[x.problem];
  id('explain').textContent=(x.problem==='ready'?'':w.names[x.next]+'. ')+w.why[x.problem];
  id('advice').dataset.tone=x.problem==='ready'?'good':x.problem==='mutual'?'warn':color[x.problem];
  id('nextstep').textContent=(x.problem==='ready'?w.final:w.action[x.next])+' ↓';
  id('nextstep').href='#pqc-'+(x.problem==='ready'?'proof':['f5','web','pod'][x.next]);
  // Keep the fictional choices across language changes without storing visitor data.
  const bits=state.slice(0,3).map(k=>keys.indexOf(k)).join('')+Number(state[3]);
  for(const [link,path] of languages){
    link.setAttribute('href',path+(bits==='0120'?'':'#pqc-demo-'+bits));
  }
}
for(let i=0;i<3;i++)id('hop'+i).onchange=e=>{state[i]=e.target.value;render()};
id('mtls').onchange=e=>{state[3]=e.target.checked;render()};
for(const key of Object.keys(plans))id(key).onclick=()=>{state=plans[key].slice();render()};
const saved=location.hash.match(/^#pqc-demo-([0-4]{3})([01])$/);
if(saved) state=[...Array.from(saved[1],digit=>keys[Number(digit)]),saved[2]==='1'];
render();
id('panel').hidden=false;
if(saved) get('pqc-demo').scrollIntoView({block:'start'});
})();
