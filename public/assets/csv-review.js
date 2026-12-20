/* Local CSV intake, glossary suggestions and data quality recommendations.
   Never post source rows, persist them or include them in a catalog draft. */
(function(root){
  'use strict';
  const node=typeof module!=='undefined'&&module.exports;
  const {train}=node?require('./demo-core.js'):root.MallemDemo;
  const limits={bytes:1000000,columns:50,rows:1000,header:120,cell:4096};
  function fail(code,record){
    const err=new Error(code);
    err.code=code;err.record=record;throw err;
  }
  function decode(buffer){
    if(buffer.byteLength>limits.bytes)fail('size');
    let text;
    try{text=new TextDecoder('utf-8',{fatal:true}).decode(buffer);}
    catch{fail('encoding');}
    return parse(text);
  }
  // Detect the separator only in the header, outside quoted fields.
  function separator(text){
    const counts=new Map([[',',0],[';',0],['\t',0]]);
    let quoted=false;
    for(let i=0;i<text.length;i++){
      const c=text[i];
      if(c==='"')quoted=!quoted;
      if(!quoted){
        if(c==='\r'||c==='\n')break;
        if(counts.has(c))counts.set(c,counts.get(c)+1);
      }
    }
    return [...counts].sort((a,b)=>b[1]-a[1])[0][0];
  }
  function parse(raw){
    if(raw.length>limits.bytes||new TextEncoder().encode(raw).length>limits.bytes)fail('size');
    if(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(raw)||/^(?:PK\x03\x04|%PDF-)/.test(raw))fail('encoding');
    const text=raw.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').replace(/^(?:[ ]*\n)+/,'');
    const sep=separator(text);
    let fields,rows=[],row=[],value='',quoted=false,closed=false,started=false;
    const finishCell=()=>{
      if(row.length>=limits.columns)fail('columns');
      row.push(value);value='';closed=false;
    };
    const finishRow=()=>{
      if(!started&&!row.length&&!value.trim()){value='';return;}
      finishCell();
      if(!fields){
        fields=row.map(v=>v.trim());
        if(fields.some(v=>!v||v.length>limits.header||/[\t\n]/.test(v)))fail('headers');
        if(new Set(fields.map(v=>v.toLowerCase())).size!==fields.length)fail('duplicate');
      }else{
        if(row.length!==fields.length)fail('width',rows.length+1);
        if(rows.length>=limits.rows)fail('rows');
        rows.push(row);
      }
      row=[];started=false;
    };
    for(let i=0;i<text.length;i++){
      const c=text[i];
      if(quoted){
        if(c==='"'){
          if(text[i+1]==='"'){value+='"';i++;}
          else{quoted=false;closed=true;}
        }else value+=c;
      }else if(c===sep){finishCell();started=true;}
      else if(c==='\n'){finishRow();}
      else if(closed){if(c!==' '&&c!=='\t')fail('quotes');}
      else if(c==='"'){
        if(value.trim())fail('quotes');
        value='';quoted=true;started=true;
      }else {value+=c;if(c.trim())started=true;}
      if(value.length>limits.cell)fail('cell');
    }
    if(quoted)fail('quotes');
    finishRow();
    if(!fields)fail('empty');
    return {uploaded:true,table:'SAMPLE_CSV',key:null,steward:'clinical',fields,rows};
  }

  // The classifier learns from bilingual names and synonyms. Descriptions and
  // suggested checks are tied to a candidate concept, never copied from a row.
  const lexicon={
    site:['site id|clinical site identifier|trial site number|site code|study site id|investigator site id|id del centro|codigo centro',
      'Study site identifier','Code for a participating study site.','Identificador del centro','Código del centro que participa en el estudio.','id'],
    siteName:['site name|investigator site name|center name|nombre del centro',
      'Study site name','Name of the center participating in the study.','Nombre del centro','Nombre del centro participante en el estudio.'],
    study:['study id|clinical study identifier|study code|trial id|protocol number|protocol id|id de estudio|codigo del estudio|id protocolo',
      'Study identifier','Code linking records for the same study or protocol.','Identificador del estudio','Código que vincula registros del mismo estudio o protocolo.','id'],
    title:['study title|study name|short study title|protocol title|trial title|nombre del estudio|titulo de estudio',
      'Study title','Name used to find the study in a registry.','Título del estudio','Nombre que permite buscar el estudio en el registro.'],
    subject:['subject id|subject identifier|unique subject id|participant id|patient id|study participant code|id paciente|id participante|codigo sujeto',
      'Participant identifier','Code linking records for the same study participant.','Identificador del participante','Código que vincula los registros de un participante.','id'],
    visit:['visit id|visit number|visit code|id visita|numero de visita',
      'Visit identifier','Identifier of a recorded visit within the study.','Identificador de visita','Código de una visita registrada en el estudio.','id'],
    visitDate:['visit date|scheduled visit date|date of visit|fecha visita|fecha de la visita',
      'Visit date','Calendar date associated with the study visit.','Fecha de visita','Fecha de la visita del estudio.','date'],
    visitStatus:['visit status|status of visit|visit state|estado de visita',
      'Visit status','Recorded state of the visit, such as planned or completed.','Estado de visita','Situación de la visita, por ejemplo prevista o realizada.'],
    enrollment:['enrollment date|enrolment date|enrolled date|registration date|fecha de inscripcion|fecha de registro',
      'Enrollment date','Date the participant was registered in the study.','Fecha de inscripción','Fecha de registro del participante en el estudio.','date'],
    activation:['site activation date|activation date|activated date|fecha de activacion',
      'Site activation date','Date the site became active for the study.','Fecha de activación','Fecha en que se activó el centro del estudio.','date'],
    start:['start date|study start date|trial start date|fecha inicio|inicio estudio',
      'Start date','Calendar date when the recorded activity begins.','Fecha de inicio','Fecha en que comienza la actividad registrada.','date'],
    end:['end date|study completion date|completion date|close date|fecha final|fecha de cierre|fecha fin',
      'End date','Calendar date when the recorded activity ends.','Fecha de fin','Fecha en que termina la actividad registrada.','date'],
    status:['study status|trial status|study state|recruitment status|estado del estudio|estado reclutamiento',
      'Study status','Current operating status of a study in the registry.','Estado del estudio','Situación actual del estudio en el registro.'],
    phase:['study phase|clinical phase|trial phase|phase|fase del estudio|fase',
      'Study phase','Phase assigned to the study in the registry.','Fase del estudio','Fase del estudio según el registro.'],
    area:['therapeutic area|therapy area|area terapeutica',
      'Therapeutic area','Business grouping for the therapeutic focus of the record.','Área terapéutica','Área en la que se clasifica el registro.'],
    sponsor:['sponsor name|study sponsor|sponsor|nombre del patrocinador|patrocinador',
      'Sponsor name','Organization listed as the study sponsor.','Patrocinador','Organización indicada como patrocinadora del estudio.'],
    country:['country code|country iso code|country iso|site country code|iso country|codigo de pais',
      'Country code','Short code for the country associated with the record.','Código de país','Código del país asociado al registro.','country'],
    countryName:['country|country name|site country|pais|nombre del pais',
      'Country','Country associated with this record.','País','País asociado al registro.'],
    product:['product id|product code|item identifier|item id|drug id|id producto|codigo de producto',
      'Product identifier','Code linking catalog entries for a product.','Identificador del producto','Código que vincula registros del mismo producto.','id'],
    name:['product name|product label|brand name|drug name|item name|nombre del producto|marca comercial',
      'Product name','Display name of the product in the catalog.','Nombre del producto','Nombre del producto que se muestra en el catálogo.'],
    market:['market code|market country code|sales market code|codigo de mercado',
      'Market code','Code for the product’s sales market.','Código de mercado','Código del mercado de venta del producto.','id'],
    lot:['batch number|batch id|lot id|lot number|lot code|numero de lote|codigo lote',
      'Lot identifier','Code used to group records from one product lot.','Identificador de lote','Código que agrupa los registros de un lote de producto.','id'],
    expiry:['expiration date|expiry date|exp date|fecha caducidad|fecha de vencimiento',
      'Expiration date','Date when the item or record expires.','Fecha de vencimiento','Fecha en que vence el artículo o registro.','date'],
    effective:['effective date|valid from|effective from date|fecha vigencia|fecha efectiva',
      'Effective date','First date the record is in effect.','Fecha de vigencia','Primer día de vigencia del registro.','date'],
    consent:['consent flag|consent indicator|consent given|indicador de consentimiento',
      'Consent indicator','Flag indicating the recorded consent status.','Indicador de consentimiento','Indicador del estado de consentimiento registrado.','boolean'],
    arm:['study arm|treatment arm|trial arm|arm|arm name|arm code|brazo de estudio|grupo de tratamiento',
      'Study arm','Group a participant is assigned to within a study.','Brazo del estudio','Grupo al que se asigna al participante en un estudio.'],
    consentDate:['consent date|informed consent date|consent signed date|fecha de consentimiento',
      'Consent date','Date recorded for the participant’s consent.','Fecha de consentimiento','Fecha registrada para el consentimiento del participante.','date'],
    randomization:['randomization date|randomisation date|fecha de aleatorizacion',
      'Randomization date','Date of the participant’s random assignment to a study group.','Fecha de aleatorización','Fecha de asignación aleatoria del participante a un grupo.','date'],
    birth:['date of birth|birth date|patient birth date|fecha de nacimiento',
      'Date of birth','Birth date recorded for the individual in this record.','Fecha de nacimiento','Fecha de nacimiento de la persona a la que se refiere el registro.','date'],
    sex:['sex|patient sex|subject sex|sexo|sexo del participante',
      'Recorded sex','Sex category as recorded in the source dataset.','Sexo registrado','Categoría de sexo que figura en el conjunto de datos de origen.'],
    gender:['gender|gender identity|patient gender|subject gender|genero|identidad de genero',
      'Recorded gender','Gender as recorded for the individual in the source.','Género registrado','Género de la persona tal como figura en el origen.'],
    sample:['sample id|specimen id|sample code|specimen identifier|id muestra|identificador de muestra',
      'Sample identifier','Code used to link a sample to its associated records.','Identificador de muestra','Código que vincula una muestra con sus registros.','id'],
    lab:['lab id|laboratory id|lab identifier|id laboratorio',
      'Laboratory identifier','Code for the laboratory associated with the record.','Identificador de laboratorio','Código del laboratorio asociado al registro.','id'],
    test:['lab test|lab test name|test name|laboratory test|nombre de prueba|prueba de laboratorio',
      'Laboratory test name','Name of the laboratory test associated with the result.','Prueba de laboratorio','Nombre de la prueba de laboratorio asociada al resultado.'],
    result:['lab result|test result|result value|lab result value|laboratory result|resultado de laboratorio|valor del resultado',
      'Laboratory result','Reported result of a laboratory test, in the source units if applicable.','Resultado de laboratorio','Resultado de una prueba en las unidades de origen, si corresponde.'],
    unit:['result unit|lab unit|unit of measure|test units|result units|unidad de medida|unidad de resultado',
      'Result unit','Unit of measurement associated with a reported result.','Unidad del resultado','Unidad de medida del resultado registrado.'],
    event:['adverse event|adverse event term|ae term|evento adverso|termino de evento adverso',
      'Adverse event term','Name recorded for a reported adverse event.','Término de evento adverso','Nombre registrado para un evento adverso comunicado.'],
    eventId:['adverse event id|ae id|event identifier|id de evento adverso',
      'Adverse event identifier','Identifier that links records for one reported adverse event.','Identificador de evento adverso','Código que vincula registros de un mismo evento adverso.','id'],
    eventDate:['adverse event start date|ae start date|event onset date|fecha de inicio del evento adverso',
      'Adverse event start date','Date the reported adverse event began.','Fecha de inicio del evento adverso','Fecha de inicio del evento adverso registrado.','date'],
    postcode:['postal code|zip code|site postal code|postcode|codigo postal',
      'Postal code','Postal code for the location in this record. Preserve leading zeros.','Código postal','Código postal de la ubicación. Conserve los ceros a la izquierda.'],
    age:['age|age years|patient age|subject age|edad|edad en anos',
      'Age in years','Age in completed years, assuming the source uses years.','Edad en años','Edad en años cumplidos si la fuente utiliza años.','whole'],
    count:['enrollment count|subject count|enrolled subjects|planned enrollment|participant count|cantidad de participantes|total inscritos',
      'Enrollment count','Number of participants associated with the record.','Total de participantes','Número de participantes asociado al registro.','whole'],
    email:['email|email address|contact email|correo electronico',
      'Email address','Email address associated with the record.','Correo electrónico','Dirección de correo asociada al registro.','email'],
    claim:['claim id|claim number|id reclamacion|numero de reclamacion',
      'Claim identifier','Code that groups entries for one claim.','Identificador de reclamación','Código que agrupa las entradas de una reclamación.','id']
  };
  const classify=train(Object.fromEntries(Object.entries(lexicon).map(([k,v])=>[k,v[0]])));
  const alias=new Map(Object.entries({
    armcd:'arm code',aeterm:'ae term',aestdtc:'ae start date',aeseq:'ae id',lbtest:'lab test',lborres:'lab result',
    lborresu:'result unit',brthdtc:'birth date',rficdtc:'consent date',visitdtc:'visit date',visitdy:'visit day',
    stdy:'study',stud:'study',subj:'subject',subjid:'subject id',usubjid:'unique subject id',pt:'patient',pat:'patient',
    siteid:'site id',studyid:'study id',patientid:'patient id',subjectid:'subject id',visitdt:'visit date',visitnum:'visit number',
    cntry:'country',ctry:'country',cd:'code',actv:'activation',dt:'date',dte:'date',dob:'birth date',prod:'product',
    prd:'product',nm:'name',mkt:'market',eff:'effective',stat:'status',sts:'status',ident:'identifier',strt:'start',vst:'visit',
    num:'number',nbr:'number',cnt:'count',amt:'amount',qty:'quantity',flg:'flag',ind:'indicator',enrl:'enrollment',exp:'expiration',desc:'description'
  }));
  const normalize=x=>x.replace(/([a-z\d])([A-Z])/g,'$1 $2').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
    .split(/[^a-z0-9]+/).filter(Boolean).map(w=>alias.get(w)||w).join(' ');
  const date=x=>/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
  const validators={
    text:()=>true,
    id:x=>!/\s/u.test(x),
    date,datetime:x=>/^\d{4}-\d{2}-\d{2}[T ](?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,9})?)?(?:Z|[+-](?:0\d|1[0-4]):?[0-5]\d)?$/.test(x)&&date(x.slice(0,10)),
    country:x=>/^[A-Z]{2}$/.test(x),country3:x=>/^[A-Z]{3}$/.test(x),
    integer:x=>/^[+-]?\d+$/.test(x),whole:x=>/^\d+$/.test(x),
    numeric:x=>/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(x),
    boolean:x=>/^(?:true|false|0|1|yes|no|y|n|s[ií])$/i.test(x),
    email:x=>/^[^\s@]+@[^\s@]+\.[^\s@.]+$/.test(x)
  };
  const descriptions={
    text:['Text','Texto'],id:['ID without spaces','ID sin espacios'],date:['Date · YYYY-MM-DD','Fecha · AAAA-MM-DD'],
    datetime:['ISO date and time','Fecha y hora ISO'],country:['2 uppercase letters','2 letras mayúsculas'],country3:['3 uppercase letters','3 letras mayúsculas'],
    integer:['Integer','Entero'],whole:['Nonnegative integer','Entero no negativo'],numeric:['Number','Número'],
    boolean:['Yes/no, true/false or 1/0','Sí/no, true/false o 1/0'],email:['Email format','Formato de correo']
  };
  const ruleNames=lang=>Object.fromEntries(Object.entries(descriptions).map(([k,v])=>[k,v[lang==='es'?1:0]]));
  const isIdentifier=/\b(id|identifier|identificador|key|uuid)\b/;
  function candidate(field){
    const words=normalize(field);
    if(!words||/^(?:code|state|id|date|status|number|type|name|description|identifier|flag|value|region|key|data)$/.test(words))return '';
    // Avoid linking an unrelated field just because it shares a generic suffix.
    const anchors=words.split(' ').filter(w=>!/^(?:code|state|id|date|status|number|type|name|description|identifier|flag|value|indicator|count|of|the|de|del|la|key|codigo|nombre|fecha|numero|unique)$/.test(w));
    const id=classify(words);
    if(id==='unknown'||!anchors.some(w=>lexicon[id][0].split(/[\s|]/).includes(w)))return '';
    const item=lexicon[id];
    if(/\b(postal|postcode|zip)\b/.test(words)&&id!=='postcode')return '';
    if((id==='eventId'||id==='eventDate')&&!/\b(adverse|adverso|ae)\b/.test(words))return '';
    if(id==='event'&&!/\b(adverse|adverso|ae)\b/.test(words))return '';
    if(id==='unit'&&!/\b(unit|units|unidad)\b/.test(words))return '';
    if(id==='result'&&(!/\b(result|resultado)\b/.test(words)||!/\b(lab|laboratory|laboratorio|test|prueba)\b/.test(words)))return '';
    if(id==='test'&&!/\b(test|prueba)\b/.test(words))return '';
    if(id==='email'&&!/\b(email|correo)\b/.test(words))return '';
    if(id==='age'&&/\b(day|days|week|weeks|months?|dias|meses|semanas)\b/.test(words))return '';
    if(id==='countryName'&&/\b(code|codigo|iso)\b/.test(words))return 'country';
    if(isIdentifier.test(words)&&item[5]!=='id')return '';
    if(/\b(date|fecha)\b/.test(words)&&item[5]!=='date')return '';
    if(item[5]==='date'&&!/\b(date|fecha|activation|effective|expiration|expiry|start|end|vigencia)\b/.test(words))return '';
    if(item[5]==='id'&&!/\b(id|identifier|code|number|codigo|numero|identificador|key)\b/.test(words))return '';
    return id;
  }

  function infer(field,values,concept){
    const words=normalize(field),base=lexicon[concept]?.[5];
    const typical=k=>values.length>0&&values.filter(validators[k]).length>=values.length*.75;
    if(base==='country'||concept==='countryName'){
      if(typical('country3'))return 'country3';
      if(typical('country')||base)return 'country';
      return 'text';
    }
    if(base==='date'||/\b(date|fecha|datetime|timestamp)\b/.test(words))return typical('datetime')?'datetime':'date';
    if(base)return base;
    if(isIdentifier.test(words))return 'id';
    if(/\b(flag|indicator|indicador|boolean)\b/.test(words))return 'boolean';
    if(/\b(count|cantidad|quantity|total)\b/.test(words))return 'whole';
    if(/\b(email|correo)\b/.test(words))return 'email';
    if(/\b(code|codigo|zip|postal|phone|number|numero)\b/.test(words))return 'text';
    if(values.length>=2){
      for(const kind of ['date','datetime','email'])if(typical(kind))return kind;
      if(typical('boolean')&&values.some(v=>/^(yes|no|true|false|s[ií])$/i.test(v)))return 'boolean';
      if(typical('integer')&&!values.some(v=>validators.numeric(v)&&v.includes('.')))return 'integer';
      if(typical('numeric'))return 'numeric';
    }
    return 'text';
  }
  const complete=m=>Boolean(m.term.trim()&&m.description.trim());
  function enrich(source,previous=[],lang='en'){
    const es=lang==='es';
    return source.fields.map((raw,i)=>{
      const field=raw.trim(),concept=candidate(field),entry=lexicon[concept];
      const values=source.rows.map(r=>r[i].trim()).filter(Boolean);
      const distinct=new Set(values).size,nonempty=values.length;
      const stats={distinct,nonempty};
      const old=previous[i];
      if(old?.field===field&&(old.edited||old.decision!=='pending'))return {...old,...stats};
      const rule=infer(field,values,concept);
      const required=rule==='id'||!source.rows.length||nonempty/source.rows.length>=.8;
      const unique=rule==='id'&&nonempty>=3&&distinct===nonempty&&isIdentifier.test(normalize(field));
      const fallback=field.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/[_-]+/g,' ').trim().replace(/^\p{L}/u,c=>c.toUpperCase())||field;
      const term=entry?entry[es?3:1]:fallback;
      const meaning={
        id:['Identifier used to link records','Identificador que vincula registros'],
        date:['Calendar date recorded for the event','Fecha del evento registrado'],
        datetime:['Date and time recorded for the event','Fecha y hora del evento registrado'],
        boolean:['Indicator of whether the condition applies','Indicador de si se cumple la condición'],
        whole:['Count recorded for this entry','Recuento registrado para la entrada'],
        numeric:['Numeric value in the original units','Valor numérico en las unidades de origen'],
        integer:['Integer recorded for this entry','Valor entero registrado para la entrada'],
        email:['Email address associated with the record','Correo electrónico asociado al registro']
      }[rule]||['Value recorded in this field','Valor registrado en este campo'];
      const description=entry?entry[es?4:2]:es?
        `${meaning[1]} («${term}»). Confirme el significado con el responsable.`:
        `${meaning[0]} (“${term}”). Confirm the business meaning with the data steward.`;
      return {field,concept,proposed:entry?term:'',term,description,rule,required,unique,...stats,decision:'pending'};
    });
  }
  function profile(source,mappings){
    const fields=mappings.map(({rule,required,unique},i)=>{
      const values=source.rows.map(r=>r[i].trim()),counts=new Map(),issues=[];
      if(unique)for(const v of values)if(v)counts.set(v,(counts.get(v)||0)+1);
      values.forEach((v,j)=>{
        const reason=!v?(required?'empty':''):unique&&counts.get(v)>1?'duplicate':validators[rule](v)?'':rule;
        if(reason)issues.push({row:j+1,reason});
      });
      return {rule,required,unique,issues,total:values.length,passed:values.length-issues.length};
    });
    return {fields,total:source.rows.length*fields.length,passed:fields.reduce((s,f)=>s+f.passed,0),
      accepted:mappings.filter(m=>complete(m)&&m.decision==='accept').length,
      unmapped:mappings.filter(m=>!complete(m)||(!m.concept&&m.decision!=='accept')).length};
  }
  function draft(source,mappings,steward,lang='en'){
    const q=profile(source,mappings);
    return {dataset:source.table,steward,simulation:true,publication:'draft',metadataComplete:q.accepted===mappings.length,
      quality:{tested:q.total>0,valuesChecked:q.total,valuesPassing:q.passed,unmappedFields:q.unmapped,openIssues:q.total-q.passed},
      fields:mappings.map((m,i)=>{
        const ok=complete(m)&&m.decision==='accept';
        return {column:m.field,decision:m.decision,term:ok?m.term.trim():null,definition:ok?m.description.trim():null,
          quality:{...q.fields[i],format:ruleNames(lang)[m.rule]}};
      })};
  }
  const api={limits,parse,decode,candidate,enrich,profile,draft,ruleNames,complete};
  if(node)module.exports=api;
  else root.MallemCSV=api;
})(globalThis);
