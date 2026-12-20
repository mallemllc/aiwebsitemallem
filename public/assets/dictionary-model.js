/* Learn column concepts from bilingual examples locally. Never retain source rows. */
(function(root){
  'use strict';
  const node=typeof module!=='undefined'&&module.exports;
  const {train}=node?require('./demo-core.js'):root.MallemDemo;
  // English and Spanish terms, definitions, training aliases and suggested semantics.
  const glossary=[
    ['Record ID','Identifier used to reference this record.','ID de registro','Identificador de referencia del registro.','id|identifier|identificador|record identifier|registro id','id'],
    ['User ID','Code assigned to a user account.','ID de usuario','Código asignado a una cuenta de usuario.','user identifier|userid|usuario id|id usuario','id'],
    ['Account ID','Reference for the account associated with this record.','ID de cuenta','Referencia de la cuenta asociada a este registro.','acct id|account number|numero cuenta','id'],
    ['Transaction ID','Reference assigned to an individual transaction.','ID de transacción','Referencia asignada a una transacción.','txn id|transaction number|id transaccion','id'],
    ['Transaction date','Date the transaction took place.','Fecha de transacción','Fecha en que se realizó la transacción.','txn dt|transaction dt|fecha transaccion','date'],
    ['Full name','Name recorded for the person or organization.','Nombre completo','Nombre registrado de la persona u organización.','name|contact name|nombre completo'],
    ['Address','Address associated with this record.','Dirección','Dirección asociada a este registro.','street address|address line|direccion postal'],
    ['Region','Geographic area associated with the record.','Región','Área geográfica asociada al registro.','sales region|region de ventas','category'],
    ['Price','Monetary value quoted for the product or service.','Precio','Valor monetario indicado para el producto o servicio.','item price|product price|precio producto','amount'],
    ['Payment date','Date the payment was made.','Fecha de pago','Fecha en que se realizó el pago.','payment dt|paid on|fecha pago','date'],
    ['Payment method','Method used to make a payment.','Método de pago','Medio utilizado para realizar un pago.','payment type|forma de pago','category'],
    ['Shipping date','Date the shipment was sent.','Fecha de envío','Fecha de expedición del envío.','ship date|shipped on|fecha envio','date'],
    ['Date of birth','Recorded birth date of the individual.','Fecha de nacimiento','Fecha registrada del nacimiento de la persona.','birth date|dob|birthdate|fecha nacimiento','date'],
    ['Patient ID','Reference assigned to a patient within the data source.','ID de paciente','Referencia asignada a un paciente en el sistema de origen.','patient identifier|pat id|id paciente','id'],
    ['Subject ID','Code identifying a participant within a study.','ID de participante','Código que identifica a un participante en un estudio.','subject identifier|participant id|subjid|usubjid|id sujeto','id'],
    ['Site ID','Reference assigned to a site or location.','ID de centro','Referencia asignada a un centro o ubicación.','site identifier|site code|codigo centro','id'],
    ['Batch ID','Reference linking items processed in the same batch.','ID de lote','Referencia de los elementos procesados en el mismo lote.','batch number|lot id|lot number|numero de lote','id'],
    ['Host name','Name assigned to a device on the network.','Nombre de host','Nombre asignado a un dispositivo en la red.','hostname|server name|nombre servidor'],
    ['Customer ID','Code linking records for the same customer.','ID de cliente','Código que relaciona registros del mismo cliente.','customer identifier|cust id|client id|customer number|cliente id|codigo cliente','id'],
    ['Customer name','Name recorded for the customer.','Nombre del cliente','Nombre registrado para el cliente.','cust name|client name|nombre cliente'],
    ['Order ID','Reference assigned to a customer order.','ID de pedido','Referencia asignada al pedido de un cliente.','order number|order no|sales order id|order identifier|pedido id|numero de pedido','id'],
    ['Order date','Date the customer placed the order.','Fecha de pedido','Fecha en que el cliente realizó el pedido.','order dt|ordered on|purchase date|fecha del pedido','date'],
    ['Order total','Total amount recorded for the order, in the applicable currency.','Total del pedido','Importe total registrado para el pedido en la moneda correspondiente.','order amount|order amt|total amount|total amt|importe total|monto total','amount'],
    ['Invoice ID','Reference assigned to the invoice.','ID de factura','Referencia asignada a la factura.','invoice number|invoice no|inv id|numero factura|factura id','id'],
    ['Invoice date','Date the invoice was issued.','Fecha de factura','Fecha de emisión de la factura.','invoice dt|invoice issue date|fecha de emision','date'],
    ['Invoice amount','Amount billed on the invoice.','Importe de factura','Importe facturado en el documento.','invoice amt|invoice total|total factura|monto factura','amount'],
    ['Amount','Monetary value of the transaction. Confirm the currency.','Importe','Valor monetario de la operación. Confirme la moneda.','amt|monto|transaction amount|importe transaccion','amount'],
    ['Currency','Currency used to express a monetary value.','Moneda','Moneda en la que se expresa un importe.','currency code|ccy|codigo moneda','category'],
    ['Product ID','Code used to identify the product in the catalog.','ID de producto','Código que identifica el producto en el catálogo.','product code|prod id|item id|sku|item sku|codigo producto','id'],
    ['Product name','Name of the product in the catalog.','Nombre del producto','Nombre del producto en el catálogo.','item name|prod name|nombre producto'],
    ['Quantity','Number of units recorded for the item.','Cantidad','Número de unidades registradas para el artículo.','qty|units|item qty|quantity ordered|unidades','number'],
    ['Unit price','Amount charged for one unit.','Precio unitario','Importe cobrado por una unidad.','price per unit|unit cost price|precio por unidad','amount'],
    ['Status','Current state of the record in its workflow.','Estado del registro','Situación actual del registro en el proceso.','order status|payment status|record status|estado del pedido|estado del pago','category'],
    ['Email address','Address used for email correspondence.','Correo electrónico','Dirección para enviar mensajes de correo electrónico.','email|e mail|customer email|email addr|correo|correo cliente','email'],
    ['Phone number','Telephone number for reaching the contact.','Teléfono','Número de teléfono de contacto.','phone|tel|mobile number|numero de telefono|celular','phone'],
    ['First name','Given name of the individual.','Nombre','Nombre de pila de la persona.','given name|fname|primer nombre'],
    ['Last name','Family name of the individual.','Apellido','Apellido de la persona.','family name|surname|lname|apellidos'],
    ['Postal code','Postal routing code for the address.','Código postal','Código de distribución postal de la dirección.','zip|zip code|zipcode|postcode|postalcode|cp','id'],
    ['Country','Country associated with this record.','País','País asociado al registro.','country code|country name|codigo de pais|pais','category'],
    ['City','City associated with the address.','Ciudad','Ciudad correspondiente a la dirección.','town|ciudad de residencia'],
    ['Employee ID','Identifier assigned to a staff member.','ID de empleado','Identificador asignado a un empleado.','emp id|employee number|id empleado','id'],
    ['Department','Organizational unit responsible for the record.','Departamento','Unidad de la organización responsable del registro.','dept|department name|nombre departamento','category'],
    ['Study ID','Code linking records from the same study.','ID de estudio','Código que relaciona registros del mismo estudio.','study identifier|trial id|protocol id|id de protocolo','id'],
    ['Sample ID','Identifier assigned to a sample.','ID de muestra','Identificador asignado a una muestra.','specimen id|sample number|id muestra','id'],
    ['Collection date','Date the sample was collected.','Fecha de recolección','Fecha en que se recogió la muestra.','sample collection date|collection dt|specimen collection date|fecha de toma de muestra','date'],
    ['Created at','Date or time when the record was created.','Fecha de creación','Fecha u hora en que se creó el registro.','created date|created on|created timestamp|create dt|fecha creacion','date'],
    ['Updated at','Date or time of the most recent change to the record.','Fecha de actualización','Fecha u hora del último cambio del registro.','modified date|last updated|updated on|updated timestamp|fecha actualizacion','date']
  ];
  const normalize=s=>s.replace(/([a-z0-9])([A-Z])/g,'$1 $2').replace(/([A-Z])([A-Z][a-z])/g,'$1 $2')
    .normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\d]+/gu,' ').trim();
  const examples=glossary.map(([en,,es,,aliases])=>[en,es,...aliases.split('|')].map(normalize));
  const predict=train(examples.map(group=>group.join('|')));
  function match(name,strict=false){
    const guess=predict(name);
    if(guess!=='unknown'&&examples[guess].includes(name))return glossary[guess];
    // A known alias resolves ties between related labels.
    const exact=examples.findIndex(group=>group.includes(name));
    if(exact>=0)return glossary[exact];
    if(/\d/.test(name))return;
    const tokens=name.split(' ').filter(t=>!['de','del','the','el','la'].includes(t));
    // Do not let a common suffix like "id" alone determine the subject.
    if(guess!=='unknown'&&examples[guess].some(example=>{
      const words=example.split(' ').filter(t=>!['de','del','the','el','la'].includes(t));
      const shared=words.filter(w=>tokens.includes(w));
      // With a selected industry, a weak general match must not turn
      // an unrelated identifier into an industry suggestion.
      if(strict&&(!tokens.join(' ').includes(words.join(' '))||
        tokens.some(w=>!words.includes(w)&&!qualifier(w))))return false;
      return shared.length>=2&&shared.length/Math.max(words.length,tokens.length)>=.66;
    }))return glossary[guess];
  }
  const types={
    text:['Text','Texto'],integer:['Integer','Entero'],decimal:['Decimal','Decimal'],
    boolean:['Boolean','Booleano'],date:['Date','Fecha'],datetime:['Date and time','Fecha y hora'],
    unknown:['Undetermined','Sin determinar']
  };
  const rules={
    id:['Preserve leading zeros and validate the identifier format.','Conserve los ceros iniciales y valide el formato del código.'],
    phone:['Preserve the country prefix and check the number format.','Conserve el prefijo internacional y compruebe el formato.'],
    email:['Check for a local part, an @ sign and a valid domain.','Compruebe la parte local, el signo @ y el dominio.'],
    category:['Compare each value with the approved list.','Compare cada valor con la lista autorizada.'],
    amount:['Check currency and permitted decimal places.','Verifique la moneda y los decimales permitidos.'],
    number:['Check the unit and permitted numeric range.','Verifique la unidad y el intervalo numérico permitido.'],
    text:['Check length and trim unintended spaces.','Revise la longitud y elimine espacios innecesarios.'],
    integer:['Check whole numbers against the permitted range.','Compruebe que los enteros estén en el intervalo permitido.'],
    decimal:['Confirm precision, decimal separator and permitted range.','Confirme la precisión, el separador decimal y el intervalo permitido.'],
    date:['Validate calendar dates and agree on a date format.','Valide las fechas del calendario y acuerde un formato.'],
    datetime:['Validate the date, time and time zone convention.','Valide la fecha, la hora y el uso de zonas horarias.'],
    boolean:['Agree on one pair of true and false values.','Acuerde un solo par de valores para verdadero y falso.'],
    unknown:['Confirm allowed values with the data owner.','Confirme los valores permitidos con el responsable de los datos.']
  };
  function iso(s){
    const m=/^(\d{4})-(\d{2})-(\d{2})(?:[T ](?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,9})?)?(?:Z|[+-](?:0\d|1[0-4]):[0-5]\d)?)?$/.exec(s);
    return m&&new Date(Date.UTC(+m[1],+m[2]-1,+m[3])).toISOString().slice(0,10)===s.slice(0,10);
  }
  function infer(name,hint,values){
    if(['id','phone','category','email'].includes(hint)||/\b(id|identifier|codigo|code|zip|phone|telefono|sku|uuid)\b/.test(name))return 'text';
    if(!values.length)return 'unknown';
    if(values.every(v=>/^(true|false|yes|no|sí|si|verdadero|falso)$/i.test(v)))return 'boolean';
    if(values.every(iso))return values.every(v=>v.length===10)?'date':'datetime';
    if(values.every(v=>/^[+-]?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(v)&&v.replace(/\D/g,'').length<=15))
      return values.some(v=>v.includes('.'))?'decimal':'integer';
    return 'text';
  }
  function general({fields,rows},lang,strict){
    const es=lang==='es',i=es?1:0;
    return fields.map((field,index)=>{
      const name=normalize(field),entry=match(name,strict),hint=entry?.[5];
      const values=rows.map(row=>row[index].trim()).filter(Boolean);
      const type=infer(name,hint,values);
      const term=entry?entry[i*2]:field.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/[_-]+/g,' ').trim().replace(/^./,c=>c.toUpperCase())||field;
      let description=entry?entry[1+i*2]:es?
        `Campo «${term}». Confirme su significado y uso con el responsable de los datos.`:
        `Field for “${term}”. Confirm its meaning and use with the data owner.`;
      if(!entry&&/\b(id|identifier|codigo|code)\b/.test(name)){
        description=es?'Código de referencia para «'+term+'». Confirme el sistema de origen y el alcance de su unicidad.':
          'Reference code for “'+term+'”. Confirm its source system and where it must be unique.';
      }else if(!entry&&['date','datetime'].includes(type)){
        description=es?'Fecha registrada para «'+term+'». Confirme el evento que se registra.':
          'Date recorded for “'+term+'”. Confirm which event it represents.';
      }
      const conflict=values.length>0&&((hint==='date'&&!['date','datetime'].includes(type))||
        (['number','amount'].includes(hint)&&!['integer','decimal'].includes(type)));
      const rule=conflict?(es?'Revise los valores con formatos inesperados. ':'Review inconsistent value formats. '):'';
      return {field,term,description,type,rule:rule+rules[hint||(/\b(id|identifier|codigo|code)\b/.test(name)?'id':type)][i],reviewed:false,
        matched:!!entry,conflict,total:rows.length,filled:values.length,distinct:new Set(values).size};
    });
  }
  // Extra header spellings only. Business definitions and rules always come
  // from the very same bilingual dictionaries used on the Free Tools pages.
  const variants={
    'drug-safety':{
      event_id:'ae id|adverse event id|event identifier|id evento|id evento adverso',
      case_id:'pv case id|safety case number|case number|case no|case identifier|id caso|numero de caso|id caso de seguridad',
      suspect_product_code:'suspect drug|suspected drug|suspect drug code|suspect product id|suspect medication|codigo de medicamento sospechoso',
      reported_event:'adverse event|ae term|reported term|event term|reported adverse event|adverse event term|reported reaction|evento adverso|evento notificado',
      first_received_on:'date first received|initial receipt date|first received date|initial report date|fecha recepcion inicial',
      latest_info_on:'most recent information date|latest receipt date|last information date|last follow up date|fecha ultima informacion',
      serious_flag:'serious|is serious|seriousness|seriousness flag|serious event flag|ae serious|es grave|indicador de gravedad',
      seriousness_criteria:'seriousness criterion|seriousness reason|serious criteria|criteria for seriousness|criterio de gravedad'
    },
    life:{
      sample_id:'specimen id|sample identifier|sample number|sample code|id muestra',
      study_id:'trial id|study identifier|study code|clinical study id|id estudio',
      site_id:'study site id|site code|collection site id|id centro|codigo centro',
      sample_type:'specimen type|sample material|tipo muestra',
      collected_at:'collection datetime|collection timestamp|sample collection date|collection date|sample collection time|collection date time|fecha de recoleccion',
      received_at:'lab receipt timestamp|receipt timestamp|lab receipt date|received date|received datetime|sample received at|lab received at|fecha de recepcion',
      lab_id:'laboratory id|receiving lab id|lab code|id laboratorio',
      status:'sample status|specimen status|estado de muestra|estado'
    },
    health:{
      appointment_id:'appt id|appointment number|booking id|id cita',location_id:'clinic id|clinic code|id centro de atencion',
      service_code:'service id|appointment type|tipo de cita',booked_at:'booking timestamp|booked on|booking datetime|fecha de reserva',
      scheduled_at:'appointment time|appointment datetime|scheduled time|hora de cita',
      duration_min:'duration minutes|appointment duration minutes|duracion minutos',status:'appt status|booking status|estado cita|estado',
      cancel_reason:'cancellation code|cancel code|cancellation reason code|motivo cancelacion'
    },
    finance:{
      transaction_id:'txn id|transaction number|payment reference|id transaccion|id pago',
      invoice_id:'invoice number|inv id|inv number|id factura|numero de factura',
      account_id:'acct id|ledger account id|id cuenta',amount:'amt|payment amt|transaction amount|importe|monto del pago',
      currency:'currency code|payment currency code|ccy|moneda',initiated_on:'payment initiated date|initiated date|fecha inicio',
      status:'payment status|transaction status|estado del pago|estado',settled_on:'settlement dt|settled date|fecha liquidacion'
    },
    retail:{
      sku:'sku code|item sku|product sku|codigo sku',product_id:'parent product id|prod id|id producto',
      product_name:'product title|item name|nombre del producto',category:'product category|categoria producto',
      unit_price:'price|product price|price per unit|precio unitario',currency:'currency code|ccy|moneda',
      available_qty:'qty available|available quantity|stock available|cantidad disponible',
      status:'product status|publication status|estado producto|estado'
    },
    factory:{
      batch_id:'batch number|lot number|lot id|id lote',product_id:'prod id|id producto',
      line_id:'production line id|assembly line id|id linea',work_order_id:'work order number|wo id|id orden',
      inspection_date:'inspection dt|inspected on|fecha inspeccion',inspected_qty:'qty inspected|inspected quantity|units inspected|cantidad inspeccionada',
      accepted_qty:'qty accepted|accepted quantity|units accepted|cantidad aceptada',rejected_qty:'qty rejected|rejected quantity|units rejected|cantidad rechazada'
    },
    freight:{
      shipment_id:'shipment number|shipment reference|id envio',carrier_id:'carrier code|id transportista',
      origin_code:'origin depot code|origin depot id|codigo origen',destination_code:'destination depot code|destination depot id|codigo destino',
      picked_up_at:'pickup timestamp|pickup datetime|pickup at|hora recogida',promised_at:'promised delivery time|promised date|delivery deadline|fecha prevista',
      delivered_at:'delivery timestamp|delivery datetime|actual delivery time|fecha entrega',status:'delivery status|shipping status|estado envio|estado'
    },
    federal:{
      record_id:'result id|maintenance result id|id registro',asset_id:'server id|host id|server asset|id activo',
      patch_id:'update id|patch code|id parche',change_id:'change request id|change number|id cambio',
      window_id:'maintenance window id|id ventana',installed_at:'installation timestamp|patch installed at|fecha instalacion',
      status:'patch status|verification state|estado del parche|estado',evidence_id:'evidence reference|verification evidence id|id evidencia'
    }
  };
  const qualifier=w=>/^(?:local|internal|external|source|system|current|recorded|reported|actual|primary|src|pv|ae|lab|clinical|study|order|sales|store|product|shipment|batch|payment|invoice|appointment|patient|server|host|patch|sample|interno|externo|origen|actual|clinico|estudio|laboratorio)$/.test(w);
  function industryMatcher(dictionaries){
    const candidates=dictionaries.flatMap(dict=>dict.fields.map(field=>{
      const aliases=variants[dict.id]?.[field[0]]?.split('|')||[];
      const examples=[field[0],field[2],field[3],...aliases].map(normalize);
      return {dict,field,examples};
    }));
    const classify=train(candidates.map(c=>c.examples.join('|')));
    const words=name=>name.split(' ').filter(w=>!['the','of','de','del','el','la','en'].includes(w));
    return header=>{
      const name=normalize(header);
      if(!name)return;
      const exact=candidates.filter(c=>c.examples.includes(name));
      if(exact.length>1)return;
      if(exact.length)return {...exact[0],origin:exact[0].examples[0]===name?'field':'alias'};
      // The model proposes a candidate. Require independent word overlap and
      // reject competing examples, identifier-only similarities and negations.
      if(/\d|\b(no|not|non|sin|unrelated|previous|old|prior|new|original)\b/.test(name))return;
      const tokens=new Set(words(name));
      if(tokens.size<2)return;
      const plausible=candidates.filter(c=>c.examples.some(alias=>{
        const known=new Set(words(alias));
        if(known.size<2||Math.abs(tokens.size-known.size)>1)return false;
        const common=[...known].filter(w=>tokens.has(w)).length;
        // Extra qualifiers may identify the source, but never assume that a
        // transformed field (e.g. event_id_hash) is the original field.
        const extra=[...tokens].filter(w=>!known.has(w));
        const qualified=extra.every(qualifier);
        return qualified&&common===known.size&&common/tokens.size>=.66;
      }));
      if(plausible.length!==1)return;
      const guess=candidates[classify(name)];
      if(guess===plausible[0])return {...guess,origin:'similar'};
    };
  }
  function applyField(base,lang,dict,field,origin='manual'){
    const i=lang==='es'?1:0;
    const [key,type]=field;
    const observed=base.observed;
    const conflict=base.filled>0&&type!=='text'&&type!==observed&&!(type==='decimal'&&observed==='integer');
    return {...base,matched:true,reviewed:false,origin,reference:key,topic:dict.id,
      type,term:field[2+i],description:field[4+i],rule:field[6+i],conflict};
  }
  function generate(source,lang,dictionaries=[]){
    const records=general(source,lang,dictionaries.length>0);
    if(!dictionaries.length)return records;
    const lookup=industryMatcher(dictionaries);
    const matches=records.map(r=>lookup(r.field));
    // A lone "status" has no dependable meaning in a mixed Life Sciences file.
    const labContext=matches.some(m=>m?.dict.id==='life'&&m.field[0]!=='status')&&
      !matches.some(m=>m?.dict.id==='drug-safety');
    return records.map((r,index)=>{
      const base={...r,observed:infer('',null,source.rows.map(row=>row[index].trim()).filter(Boolean)),
        origin:r.matched?'general':'unknown',reference:'',topic:''};
      const m=matches[index];
      if(!m)return base;
      if(dictionaries.length>1&&m.field[0]==='status'&&!labContext&&['status','estado'].includes(normalize(r.field)))return base;
      return applyField(base,lang,m.dict,m.field,m.origin);
    });
  }
  const origins={
    field:['Dictionary field','Campo del diccionario'],alias:['Term or synonym','Término o sinónimo'],
    similar:['Similar header','Encabezado similar'],manual:['Selected by you','Selección manual'],
    general:['General glossary','Glosario general'],unknown:['No reliable match','Sin coincidencia fiable']
  };
  const api={generate,types,applyField,origins};
  if(node)module.exports=api;
  else root.MallemDictionary=api;
})(globalThis);
