/* Small models for interactive, fictional examples. No network or storage. */
(function(root) {
  'use strict';
  const norm = text=>text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,'');
  const stop = new Set('a an and i we it me my you the is was of have at to from for in on de una las los un por la las le he mi yo que se en el del con nos sus para al'.split(' '));
  function terms(text){
    const tokens=(norm(text).match(/[a-z]+/g)||[]).filter(t=>!stop.has(t));
    const result=new Map();
    const add=(k,w)=>result.set(k,(result.get(k)||0)+w);
    tokens.forEach((t,i)=>{
      add(t,1);
      if(i) add(tokens[i-1]+' '+t,1.4);
      // Light character features help with plurals and verb endings.
      if(t.length>4) for(let n=0;n<=t.length-4;n++) add('~'+t.slice(n,n+4),.22);
    });
    return result;
  }
  // Fit TF-IDF on labeled examples. Predict by weighted cosine similarity
  // to the two nearest examples per label, abstaining when evidence is weak.
  function train(labels){
    const docs=[],freq=new Map();
    for(const [label,examples] of Object.entries(labels)){
      for(const example of examples.split('|')){
        const x=terms(example);
        docs.push({label,x});
        for(const k of x.keys())freq.set(k,(freq.get(k)||0)+1);
      }
    }
    function vector(features){
      const v=new Map(); let square=0;
      for(const [k,a] of features) if(freq.has(k)){
        const val=a*(1+Math.log((docs.length+1)/(freq.get(k)+1)));
        v.set(k,val);square+=val*val;
      }
      const len=Math.sqrt(square)||1;
      for(const [k,a] of v)v.set(k,a/len);
      return v;
    }
    for(const d of docs)d.x=vector(d.x);
    return text=>{
      const f=terms(text);
      if(![...f.keys()].some(k=>!k.startsWith('~') && freq.has(k)))return 'unknown';
      const v=vector(f), scores={};
      for(const {label,x} of docs){
        let dot=0;
        for(const [k,a] of x)dot+=a*(v.get(k)||0);
        (scores[label]||=[]).push(dot);
      }
      const ranked=Object.entries(scores).map(([label,values])=>{
        const [first,second=0]=values.sort((a,b)=>b-a);
        return [label,first+.26*second];
      }).sort((a,b)=>b[1]-a[1]);
      return ranked[0][1]<.14||ranked[0][1]-ranked[1][1]<.018?'unknown':ranked[0][0];
    };
  }
  const medical=train({
    concern:'My main concern is a cough|I feel tired|I have a headache|My throat is sore|I have pain in my shoulder|My eyes feel itchy|My sleep is poor|My wrist hurts|I am here about my knee|Tengo tos y dolor de garganta|Me siento cansado|Me duele la cabeza|Mi problema es el sueño|Me duele la muñeca|Vengo por molestias en el hombro|Tengo picor de ojos',
    context:'It started two days ago|It began a week ago|It happens every morning|This has lasted three weeks|Symptoms are worse at night|Since last week|It started on Monday|No changes since yesterday|Empezó hace dos días|Comenzó la semana pasada|Desde ayer|Ocurre todas las mañanas|Dura tres semanas|Por la noche es peor',
    request:'Can I get a copy of the visit notes|I would like a copy of the report|Could you send me the forms|Please share my records|I need a letter for work|I need an interpreter|I would like an appointment|Quisiera una copia del informe|Necesito un justificante para el trabajo|¿Puede enviarme los documentos?|Me gustaría una cita|Necesito un intérprete',
    next:'We will schedule a follow up visit|I will send a summary through the portal|Our office will call tomorrow|The team will arrange an interpreter|We agreed to follow up by phone|I will share the visit notes|El equipo llamará mañana|Enviaremos un resumen por el portal|Vamos a programar una cita de seguimiento|La oficina solicitará un intérprete|Compartiré las notas de la consulta'
  });
  const meetings=train({
    action:'I will send the statement by Friday|We will upload the report tomorrow|I can share the summary on Tuesday|I will confirm the date|I agreed to call next week|We agreed to submit the forms|I will check and confirm|I will schedule a review|I will provide the updated list|We will prepare a checklist|Enviaré el informe el viernes|Voy a compartir los documentos|Llamaré el lunes|Prepararé la lista mañana|Subiré el formulario|Confirmaré la fecha|Programaremos una reunión|Revisaré las cifras|Acordamos enviar el resumen',
    open:'Could we discuss it later|Maybe we should change this|Can you send the statement|We might reschedule|We are considering a change|We need to decide|This is only a suggestion|What about moving to May|¿Podría enviar los documentos?|Tal vez cambiemos la reunión|Podríamos estudiar otra opción|Queda por decidir|Es solo una propuesta',
    context:'We discussed the quarterly report|We reviewed our account documents|The meeting covered the annual summary|The team received the forms|The statement arrived today|The office is closed on Monday|Thanks for joining|Revisamos los documentos de la cuenta|Hablamos del informe trimestral|La oficina está cerrada|Gracias por asistir|Recibimos los formularios'
  });
  const products=train({
    bottle:'stainless steel water bottle|reusable bottle flask|tumbler drinkware|vacuum travel mug|botella de agua|termo de acero|vaso térmico|botella reutilizable',
    shirt:'cotton tee shirt|short sleeve t-shirt|long sleeve shirt|polo jersey|camiseta de algodón|camisa de manga corta|polo de deporte',
    bag:'backpack with pockets|daypack school backpack|hiking rucksack|laptop bag|mochila de viaje|mochila escolar|bolsa para portátil'
  });
  const cargo=train({
    cold:'chilled refrigerated reefer|keep cold frozen goods|temperature controlled shipment|cold chain cargo|refrigerado cadena de frío|congelados mantener frío|temperatura controlada',
    fragile:'fragile glassware|fragile handle with care|glass breakable items|ceramics glass|mercancía frágil|cristal cerámica|manipular con cuidado',
    general:'general cargo dry goods|boxed paper standard freight|dry van clothing|packaged books|nonperishable office supplies|carga general seca|papel en cajas|ropa libros|material de oficina'
  });
  const releaseAreas={
    bmc:'BMC patch analysis|patch report|TSSA target list|BMC server automation|NSH script|BL package job|análisis de parches BMC|informe de parches|servidores TSSA|script NSH|tarea de paquetes BL',
    rpm:'RPM installation|RPM build|package dependencies|RPM package upgrade|dependency check|package install|instalación RPM|dependencias RPM|compilación del paquete|actualización del paquete RPM',
    policy:'SELinux policy test|SELinux policy review|policy validation|access policy|application permissions|prueba de política SELinux|validación de políticas|permisos de aplicación',
    os:'OS health check|service restart|Linux operating system|disk space|reboot check|system health|estado del sistema operativo|reinicio de servicios|espacio en disco|estado del servidor Linux',
    devops:'DevOps rollback test|release pipeline|rollback rehearsal|CI CD workflow|build pipeline|DevOps release|prueba de reversión DevOps|flujo de despliegue|plan de reversión|integración continua'
  };
  const classifyCheck=train(releaseAreas);
  const releaseStatus=new Map([
    ['pass','pass'],['ok','pass'],['fail','fail'],['fallo','fail'],['pending','pending'],['pendiente','pending']
  ]);
  function reviewRelease(text){
    const entries=text.split(/\r?\n/).flatMap((raw,i)=>{
      if(!raw.trim())return [];
      const parts=raw.split('|').map(x=>x.trim());
      const [state,description='']=parts;
      const status=parts.length===2&&description?releaseStatus.get(norm(state)):'';
      // A missing status or contradictory note must never count as a pass.
      const uncertain=/\b(no|not|never|fail\w*|fall\w*|error\w*|pending|pendiente|missing|falta\w*|blocked|bloquead\w*|sin)\b/.test(norm(description));
      const area=classifyCheck(description.replace(/\b(test|check|review|prueba|comprobar|control)\b/gi,' '));
      return [{n:i+1,area,status:!status||(status==='pass'&&uncertain)?'unclear':status}];
    });
    const checks=Object.keys(releaseAreas).map(area=>{
      const matches=entries.filter(entry=>entry.area===area);
      const statuses=new Set(matches.map(entry=>entry.status));
      const status=!matches.length?'missing':statuses.size>1?'conflict':matches[0].status;
      return {area,status,lines:matches.map(entry=>entry.n)};
    });
    const unknown=entries.filter(entry=>entry.area==='unknown').map(entry=>entry.n);
    const passed=checks.filter(c=>c.status==='pass').length;
    return {checks,unknown,passed,complete:passed===checks.length&&!unknown.length};
  }
  const negated=/\b(no|not|never|wont|cannot|cant|didnt|dont|not yet|pending|maybe|might|possibly|tentative|if|could|considering|unless|(?:i|we|they|he|she) may|unsure|havent|hasnt|would|quizas|tal vez|pendiente|si|posible|podriamos|sin confirmar|nunca|aun no)\b/;
  function notes(text,finance){
    return text.split(/\n+/).map(t=>t.trim()).filter(Boolean).map((line,i)=>{
      const m=line.match(/^([^:]{1,38}):\s*(.+)$/);
      const who=m?m[1].trim():'',speech=m?m[2].trim():line;
      let tag=finance?meetings(speech):medical(speech);
      if (finance && (negated.test(norm(speech))||speech.includes('?')))tag='open';
      if (finance && tag==='action' && (!who||!/\b(will|(?:i|we)['’]ll|agreed to|voy a|acordamos|vamos a)\b|[a-z]+(?:aré|eré|iré|aremos|eremos|iremos)(?=\s|[.,!]|$)/i.test(speech)))tag='unknown';
      if (!finance && tag==='next' && (negated.test(norm(speech))||speech.includes('?')||!/^(doctor|dr\.?|clinician|nurse|medic[oa]|profesional|enfermer[oa]|personal|doctor[ae]?)$/i.test(norm(who))))tag='unknown';
      const deadline=speech.match(/\b(?:(?:by|on|next|el|para el)\s+)?(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|lunes|martes|miércoles|jueves|viernes|sábado|domingo|tomorrow|today|mañana|hoy|next week|la próxima semana|\d{4}-\d{2}-\d{2})\b/i);
      return {tag,who,speech,line,n:i+1,due:deadline?.[0]||''};
    });
  }

  function matches(text,pattern,group=0){
    return [...new Set(Array.from(text.matchAll(pattern),m=>m[group].trim()).filter(Boolean))];
  }
  function catalog(text) {
    const categoryWords=/\b(?:bottles?|flask|tumbler|drinkware|mugs?|botellas?|termo|vaso|tee|shirts?|polo|jersey|camisetas?|camisas?|backpacks?|daypack|rucksack|bags?|mochilas?|bolsas?)\b/i;
    const category=categoryWords.test(text)?products(text):'unknown';
    const color=matches(text,/\b(?:blue|red|green|black|white|navy|gray|grey|pink|yellow|orange|purple|azul(?: marino)?|roj[oa]|verde|negr[oa]|blanc[oa]|gris|rosa|amarill[oa]|naranja|morado)\b/gi);
    const material=matches(text,/\b(?:stainless steel|steel|alumin[i]?um|cotton|polyester|nylon|canvas|leather|silicone|plastic|acero inoxidable|acero|aluminio|algodón|algodon|poliéster|poliester|nailon|lona|cuero|silicona|plástico)\b/gi);
    const volume=matches(text,/\b\d+(?:[.,]\d+)?\s*(?:ml|litres?|liters?|litros?|l|fl oz|oz)\b/gi);
    const size=matches(text,/\b(?:size|talla)\s*[:=-]?\s*(xxl|xl|xs|s|m|l|small|medium|large|mediana|grande|\d+)\b/gi,1);
    const clean=list=>[...new Map(list.map(x=>[norm(x).replace(/\s/g,''),x])).values()];
    return {category,color:clean(color),material:clean(material),volume:clean(volume),size:clean(size)};
  }
  function freight(text){
    const route=text.match(/(?:\bfrom\s+|\bdesde\s+|\bde\s+|^)([^,;\n:]{2,48}?)\s+(?:to|a|hasta|->|→)\s+([^.,;:\n]{2,48}?)(?=\s+(?:on|by|for|el|para|\d)|[.,;:\n]|$)/im);
    const cities=pattern=>matches(text,pattern,1);
    const origins=cities(/(?:^|[,;\n])[ \t]*(?:origin|origen|from|desde)[ \t]*[:=][ \t]*([^,;\n.]+)/gi);
    const destinations=cities(/(?:^|[,;\n])[ \t]*(?:destination|destino|to|hasta)[ \t]*[:=][ \t]*([^,;\n.]+)/gi);
    const pallets=matches(text,/\b\d+\s*(?:pallets?|palets?|palés?|pales|tarimas?|cartons?|boxes|crates?|cajas?|bultos?)\b/gi);
    const weight=matches(text,/\b\d+(?:[.,]\d+)?\s*(?:kg|kilograms?|kilogramos?|lb[s]?|pounds?|tons?|toneladas?|t)\b/gi);
    const pickup=matches(text,/\b(?:pick[ \t-]?up|collection|recogida|retiro|recolección)\b[ \t]*[:=]?[ \t]*([^\n;,.:][^\n;,.]*)/gi,1);
    const delivery=matches(text,/\b(?:deliver(?:y)?|drop[ \t-]?off|entrega)\b[ \t]*[:=]?[ \t]*([^\n;,.:][^\n;,.]*)/gi,1);
    // Compare local dates and times without depending on the viewer's time zone.
    const dateIssues=[];
    function parseWindow(name,values){
      if(values.length!==1)return;
      const m=values[0].match(/^(\d{4}-\d{2}-\d{2})(?:[ T]([01]?\d|2[0-3]):([0-5]\d))?$/);
      if(!m||Number.isNaN(Date.parse(m[1]))||new Date(m[1]).toISOString().slice(0,10)!==m[1]){
        dateIssues.push(name);return;
      }
      return {date:m[1],minutes:Number(m[2])*60+Number(m[3])};
    }
    const start=parseWindow('pickup',pickup),end=parseWindow('delivery',delivery);
    if(start&&end&&(start.date>end.date||(start.date===end.date&&start.minutes>end.minutes)))dateIssues.push('pickup','delivery');
    const invalid=dateIssues.length>0;
    const handling=cargo(text);
    return {handling,invalid,dateIssues,fields:{origin:origins.length?origins:route?[route[1].trim()]:[],destination:destinations.length?destinations:route?[route[2].trim()]:[],pallets,weight,pickup,delivery}};
  }


  // Draw a synthetic camera crop. Training frames and interactive frames
  // use different seeds. The inspector only receives pixels, never labels.
  const side=112;
  function renderPart(present,light,seed){
    let s=seed>>>0;
    const rand=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
    const cx=56+rand()*5-2.5,cy=56+rand()*5-2.5,rot=rand()*Math.PI;
    const rgba=new Uint8ClampedArray(side*side*4);
    for(let y=0;y<side;y++){
      const brush=rand()*7-3;
      for(let x=0;x<side;x++){
        const u=x-cx,v=y-cy,r=Math.hypot(u,v),a=Math.atan2(v,u);
        const lightSide=Math.cos(a+2.28);
        const hex=r*Math.cos(((a+rot+Math.PI*4)%(Math.PI/3))-Math.PI/6);
        let q=134+brush-(x+y-112)*.32+Math.sin(y*2)*3;
        if(r<46)q-=18*(1-lightSide)*(46-r)/14;
        if(r<38)q=71-56*lightSide;
        if(r<35)q=149+52*lightSide;
        if(r<32)q=172+53*Math.cos(2*a+.86)+5*Math.sin(3*r);
        if(r<28)q=65+34*lightSide;
        if(r<24)q=33-18*lightSide+13*Math.sin(r*3.6+a);
        if(r<17)q=14+r*.5;
        if(present){
          if(hex<26)q=50;
          if(hex<24.5)q=135+85*lightSide;
          if(hex<21.4)q=188+brush+23*Math.sin((u-v)*.06);
          if(hex<10)q=56-44*lightSide;
          if(hex<8.6)q=29+lightSide*6;
        }
        q=(q+rand()*12-6)*light;
        const idx=(y*side+x)*4;
        rgba[idx]=q*.94;rgba[idx+1]=q;rgba[idx+2]=q*1.06;rgba[idx+3]=255;
      }
    }
    return rgba;
  }
  function features(pixels){
    const rings=Array.from({length:9},()=>[0,0]);
    for(let y=0;y<side;y+=2)for(let x=0;x<side;x+=2){
      const id=Math.floor(Math.hypot(x-56,y-56)/6);
      if(id<rings.length){rings[id][0]+=pixels[(y*side+x)*4+1];rings[id][1]++;}
    }
    const values=rings.map(([a,n])=>a/n);
    return values.map(x=>x/Math.max(1,values.at(-1)));
  }
  let library;
  function inspect(pixels){
    if(!library) library=Array.from({length:40},(_,i)=>{
      const present=Boolean(i%2);
      return {present,x:features(renderPart(present,.55+Math.floor(i/2)*.04,78341+i*4219))};
    });
    const x=features(pixels);
    const nearest=library.map(o=>({present:o.present,distance:Math.sqrt(o.x.reduce((a,v,i)=>a+(v-x[i])**2,0))})).sort((a,b)=>a.distance-b.distance).slice(0,5);
    if(nearest[0].distance>.65)return 'unknown';
    return nearest.filter(t=>t.present).length>=3?'present':'missing';
  }
  const api={train,notes,reviewRelease,catalog,freight,side,renderPart,inspect};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.MallemDemo=api;
})(globalThis);
