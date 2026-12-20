// Service pages in both languages share stable keys. Examples use illustrative data.
export const services = {
 en: [
  {
   key:'data', icon:'data', slug:'data-management', previous:'informatica-data-governance',
   label:'Data management', link:'Explore data management',
   short:'Give teams a consistent view of customers, orders and performance, even when the data comes from different sources.',
   intro:'When reports disagree, we trace the figures back to their source, agree on what each measure means and put checks in place to catch errors.',
   description:'Mallem LLC helps teams define business metrics, reconcile reporting differences and maintain data quality across systems.',
   action:'Discuss your data', prompt:'Which records or reports are difficult to reconcile?',
   example:'Why do order totals differ?',
   rows:[['Sales report','1,240 orders placed'],['Finance report','1,206 orders shipped'],['Difference','34 awaiting shipment']],
   lesson:'Both teams can be right. Distinguishing orders placed from orders shipped explains the gap and gives each report a clear purpose.',
   steps:[
    ['A map of the data','We trace the records from their source to the report and identify the calculations or filters that affect each total.'],
    ['Agreed definitions','Business owners review what to count, which dates to use and how to handle exceptions. We document those decisions alongside the data.'],
    ['Quality checks','We build and test checks for missing, duplicate or inconsistent records and show the team how to investigate exceptions.']
   ],
   first:'Choose one report or dataset your team spends time correcting. Tell us who uses it and what they need to trust.'
  },
  {
   key:'integration', icon:'apps', slug:'application-integration', previous:'saml-single-sign-on',
   label:'Application integration', link:'Explore integration',
   short:'Connect the applications your teams already use so a change in one system reaches the others without retyping it.',
   intro:'We connect the applications that handle the same business process so teams can share updates without sending spreadsheets back and forth.',
   description:'Mallem LLC connects business applications so teams can share accurate customer, order and billing information without duplicate entry.',
   action:'Discuss your applications', prompt:'Which applications need to exchange information?',
   example:'A shipment leaves the warehouse',
   rows:[['Warehouse','Marks the order as shipped'],['Sales','Receives a tracking number'],['Billing','Receives the shipment date']],
   lesson:'The warehouse records the shipment once. Sales can answer customer questions and billing can prepare the invoice using the same event.',
   steps:[
    ['A plan for sharing updates','We identify which application owns each field, where it needs to go and how quickly the receiving system needs it.'],
    ['A tested connection','We build the connection and check how each system handles new records, corrections and repeated messages.'],
    ['A way to resolve missed updates','We make failed transfers visible and give the support team a procedure for checking and safely replaying them.']
   ],
   first:'Choose two applications that share information today. Describe one update that employees have to enter more than once.'
  },
  {
   key:'automation', icon:'deploy', slug:'process-automation', previous:'linux-patch-automation',
   label:'AI and process automation', link:'Explore AI and automation',
   short:'Use AI to sort requests and pull details from documents. Route exceptions to the people who can resolve them.',
   intro:'We help you test whether artificial intelligence can reduce manual work in one business process. Start with a task such as reviewing incoming requests, extracting document details or drafting responses from approved material.',
   description:'Plan an AI pilot with Mallem LLC. Test document processing, request routing and human review before expanding automation across your business.',
   action:'Discuss an AI pilot', prompt:'Which tasks take the most time, and what needs a person’s approval?',
   example:'A supplier sends an incomplete form',
   rows:[['AI extracts','Supplier name and address'],['A rule flags','Missing registration number'],['A reviewer decides','Request the missing details']],
   lesson:'AI helps read the document. Your rules identify missing fields, and the reviewer decides what happens next.',
   steps:[
    ['A clear pilot scope','We select a recurring task, record how much time it takes today and agree on the errors that matter most to your team.'],
    ['A workflow your team can test','We use approved sample data to compare AI suggestions with expected answers. We define when to stop for human review and how to handle missing or conflicting details.'],
    ['A decision about rollout','We compare accuracy, handling time and the number of corrections with the current process. You get a recommendation to expand, adjust or stop the pilot.']
   ],
   first:'Describe one task that involves reading or retyping information. Tell us which decisions your team needs to keep. Leave out customer details and confidential records.'
  }
 ],
 es: [
  {
   key:'data', icon:'data', slug:'gestion-de-datos', previous:'gobierno-de-datos-informatica',
   label:'Gestión de datos', link:'Ver gestión de datos',
   short:'Ofrezca a sus equipos una visión coherente de los clientes, los pedidos y los resultados, aunque los datos provengan de distintas fuentes.',
   intro:'Cuando dos informes difieren, rastreamos las cifras hasta su origen, acordamos qué significa cada métrica y establecemos controles para detectar errores.',
   description:'Mallem LLC ayuda a definir métricas de negocio, conciliar informes y mantener la calidad de los datos entre sistemas.',
   action:'Consultar sobre datos', prompt:'¿Qué registros o informes son difíciles de conciliar?',
   example:'¿Por qué difieren los totales?',
   rows:[['Ventas','1.240 pedidos recibidos'],['Finanzas','1.206 pedidos enviados'],['Diferencia','34 pendientes de envío']],
   lesson:'Ambos equipos pueden tener razón. Distinguir los pedidos recibidos de los enviados explica la diferencia y aclara el propósito de cada informe.',
   steps:[
    ['Un mapa de los datos','Rastreamos los registros desde su origen hasta el informe e identificamos los cálculos y filtros que afectan a cada cifra.'],
    ['Definiciones acordadas','Los responsables revisan qué contar, qué fechas utilizar y cómo tratar las excepciones. Documentamos esas decisiones junto a los datos.'],
    ['Controles de calidad','Creamos reglas para detectar registros incompletos, duplicados o incoherentes y enseñamos al equipo a investigar las excepciones.']
   ],
   first:'Elija un informe o conjunto de datos que su equipo tenga que corregir a menudo. Cuéntenos quién lo utiliza y qué información necesita verificar.'
  },
  {
   key:'integration', icon:'apps', slug:'integracion-de-aplicaciones', previous:'inicio-de-sesion-saml',
   label:'Integración de aplicaciones', link:'Ver integración',
   short:'Conecte las aplicaciones que ya utiliza para que cada cambio llegue a los demás sistemas sin tener que introducirlo de nuevo.',
   intro:'Conectamos las aplicaciones que intervienen en un mismo proceso para que los equipos puedan compartir novedades sin enviarse hojas de cálculo.',
   description:'Mallem LLC conecta aplicaciones empresariales para compartir datos de clientes, pedidos y facturación sin duplicar tareas.',
   action:'Consultar sobre integración', prompt:'¿Qué aplicaciones deben intercambiar información?',
   example:'Un pedido sale del almacén',
   rows:[['Almacén','Registra el envío'],['Ventas','Recibe el número de seguimiento'],['Facturación','Recibe la fecha de envío']],
   lesson:'El almacén registra el envío una vez. Ventas puede responder al cliente y Facturación puede preparar la factura con los mismos datos.',
   steps:[
    ['Un plan de intercambio','Identificamos qué aplicación mantiene cada dato, a qué sistemas debe llegar y en qué plazo.'],
    ['Una conexión probada','Creamos la conexión y comprobamos cómo responde cada sistema ante registros nuevos, correcciones y mensajes repetidos.'],
    ['Un procedimiento para recuperar envíos','Hacemos visibles los fallos y documentamos cómo revisar y repetir las transferencias de forma segura.']
   ],
   first:'Elija dos aplicaciones que compartan datos. Describa un cambio que los empleados deban introducir más de una vez.'
  },
  {
   key:'automation', icon:'deploy', slug:'automatizacion-de-procesos', previous:'automatizacion-parches-linux',
   label:'IA y automatización de procesos', link:'Explorar IA y automatización',
   short:'Use la IA para clasificar solicitudes y extraer datos de documentos. Envíe las excepciones a las personas que puedan resolverlas.',
   intro:'Le ayudamos a evaluar si la inteligencia artificial reduce el trabajo manual en un proceso. Puede empezar por revisar solicitudes, extraer datos de documentos o redactar respuestas con material aprobado.',
   description:'Planifique una prueba piloto de IA con Mallem LLC. Evalúe el procesamiento de documentos, la asignación de solicitudes y la revisión humana.',
   action:'Consultar sobre un piloto de IA', prompt:'¿Qué tareas llevan más tiempo y qué decisiones requieren aprobación humana?',
   example:'Un proveedor envía un formulario incompleto',
   rows:[['La IA extrae','Nombre y dirección'],['Una regla detecta','Falta el número de registro'],['El responsable decide','Solicitar el dato pendiente']],
   lesson:'La IA ayuda a leer el documento. Las reglas detectan datos que faltan y la persona responsable decide cómo proceder.',
   steps:[
    ['Alcance de la prueba piloto','Elegimos una tarea recurrente, medimos cuánto tarda hoy y acordamos qué errores son más importantes para su equipo.'],
    ['Un proceso que su equipo puede probar','Usamos datos de ejemplo autorizados para comparar las sugerencias de la IA con las respuestas esperadas. Definimos cuándo solicitar revisión humana y cómo gestionar datos incompletos o contradictorios.'],
    ['Una recomendación para la siguiente fase','Comparamos la precisión, el tiempo de gestión y las correcciones con el proceso actual. Recomendamos ampliar, ajustar o detener la prueba.']
   ],
   first:'Describa una tarea que requiera leer o volver a introducir datos. Indique qué decisiones desea conservar en manos de su equipo. Omita datos personales y confidenciales.'
  }
 ]
}
