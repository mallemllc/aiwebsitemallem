export const references=[
 [
  "Component templates",
  "Plantillas de componentes",
  "https://docs.helixops.ai/bin/Automation-DevSecOps/Server-Automation/TrueSight-Server-Automation/tssa244/Using/Working-with-components-and-component-templates/Creating-a-component-template/"
 ],
 [
  "Component discovery",
  "Descubrimiento de componentes",
  "https://docs.helixops.ai/bin/Automation-DevSecOps/Server-Automation/TrueSight-Server-Automation/tssa244/Using/Creating-and-modifying-TrueSight-Server-Automation-jobs/Creating-and-modifying-Component-Discovery-Jobs/Creating-Component-Discovery-Jobs/"
 ],
 [
  "Compliance Jobs",
  "Comprobación del cumplimiento",
  "https://docs.helixops.ai/bin/Automation-DevSecOps/Server-Automation/TrueSight-Server-Automation/tssa244/Using/Creating-and-modifying-TrueSight-Server-Automation-jobs/Jobs-for-auditing-and-compliance/Creating-and-modifying-Compliance-Jobs/Creating-Compliance-Jobs/"
 ],
 [
  "Building a BLPackage",
  "Creación del BLPackage",
  "https://docs.helixops.ai/bin/Automation-DevSecOps/Server-Automation/TrueSight-Server-Automation/tssa244/Using/Deploying-files-and-applications-using-packages-and-depot-objects/Adding-a-BLPackage-to-the-Depot/"
 ],
 [
  "BLPackage file actions",
  "Acciones del paquete",
  "https://docs.helixops.ai/bin/Automation-DevSecOps/Server-Automation/TrueSight-Server-Automation/tssa244/Using/Deploying-files-and-applications-using-packages-and-depot-objects/BLPackage-Editing/Changing-object-attributes-in-a-BLPackage/"
 ],
 [
  "Deploy Jobs",
  "Tareas de implementación",
  "https://docs.helixops.ai/bin/Automation-DevSecOps/Server-Automation/TrueSight-Server-Automation/tssa244/Using/Creating-and-modifying-TrueSight-Server-Automation-jobs/Jobs-for-deployment/Creating-and-modifying-Software-and-BLPackage-Deploy-Jobs/Creating-a-Deploy-Job/"
 ],
 [
  "Deployment phases",
  "Fases de implementación",
  "https://docs.helixops.ai/bin/Automation-DevSecOps/Server-Automation/TrueSight-Server-Automation/tssa244/Using/Creating-and-modifying-TrueSight-Server-Automation-jobs/Jobs-for-deployment/Creating-and-modifying-Software-and-BLPackage-Deploy-Jobs/Phases-of-a-Deploy-Job/"
 ],
 [
  "NSH Script Jobs",
  "Tareas de scripts NSH",
  "https://docs.helixops.ai/bin/Automation-DevSecOps/Server-Automation/TrueSight-Server-Automation/tssa244/Using/Creating-and-modifying-TrueSight-Server-Automation-jobs/Jobs-for-deployment/Creating-and-modifying-Network-Shell-Script-Jobs/Creating-Network-Shell-Script-Jobs/"
 ],
 [
  "Creating a Batch Job",
  "Creación de una tarea por lotes",
  "https://docs.helixops.ai/bin/Automation-DevSecOps/Server-Automation/TrueSight-Server-Automation/tssa244/Using/Creating-and-modifying-TrueSight-Server-Automation-jobs/Creating-and-modifying-Batch-Jobs/Creating-a-Batch-Job/"
 ],
 [
  "Batch Job options",
  "Opciones de ejecución",
  "https://docs.helixops.ai/bin/Automation-DevSecOps/Server-Automation/TrueSight-Server-Automation/tssa244/Using/Creating-and-modifying-TrueSight-Server-Automation-jobs/Creating-and-modifying-Batch-Jobs/Creating-a-Batch-Job/Batch-Job-Options/"
 ],
 [
  "Linux logrotate manual",
  "Manual de logrotate para Linux",
  "https://www.man7.org/linux/man-pages/man8/logrotate.8.html"
 ]
]

export const rollout={
 en:{
  slug:'bmc-tssa-multi-server-deployment',
  topic:'Server automation',category:'BMC TrueSight',time:'6 min read',
  title:'Which 28 of these 120 servers need a change?',
  deck:'Use BMC TrueSight Server Automation (TSSA) to find a missing log rotation rule, build one BLPackage and test it on three servers before a wider rollout.',
  jump:'Try the 120-server demo',
  intro:[
   'An online retailer notices that application logs are filling the disks on several order servers. A recent rebuild left some machines without the configuration that tells Linux when to rotate those logs. The change window starts tonight. Would you copy the file to all 120 machines?',
   'In this fictional example, six servers cannot be reached and 14 do not run the Orders application. Of the 100 confirmed application servers, 72 already have the approved file. That leaves 28 candidates. The team can explain why each of the other 92 machines will stay untouched.'
  ],
  environment:'These steps use the TSSA 24.4 console. Start in a test environment with registered servers, reachable RSCD agents and a role authorized to manage templates, jobs and Depot objects. The names and approval process below are examples.',
  sections:['Create a Component Template','Build the BLPackage','Set up the Deploy Job','Create the master Batch Job','Try the rollout','What to report after the change'],
  steps:[
   [
    ['Identify the application.','In Component Templates, right-click a folder and choose New → Component Template. Name it CT_Orders_Logs. Add the application executable /opt/orders/bin/orders-api and the configuration file /etc/logrotate.d/orders-api as file parts. Finish the wizard and open the template for editing.'],
    ['Separate discovery from compliance.','Enable discovery and compliance. On the Discover tab, use the presence of the Orders executable as the signature. Leave the configuration file out of the signature. Otherwise the servers missing that file could disappear from your results.'],
    ['Define the standard.','Create a compliance rule that requires the configuration file to exist. Check its owner, group and permissions against the approved baseline, here root, root and 0644. Use a separate read-only comparison with the approved file to confirm its contents. Treat a collection error as unknown.'],
    ['Build the target list.','In Jobs, choose New → Component Discovery Job and select the template and the candidate server group. Run it. Then choose New → Compliance Job for the discovered components. Save it as CJ_Orders_Verify and run it with automatic remediation off. Review the results and put only confirmed missing-file cases into an approved group. Investigate existing files with unexpected contents separately.']
   ],
   [
    ['Prepare one reference file.','On a reference server, test the Orders rule for daily rotation, 14 retained rotations and compression. Confirm how the application reopens its log and check the local rotation schedule. Capture only /etc/logrotate.d/orders-api.'],
    ['Create a versioned package.','In the Depot, right-click the destination folder and choose New → BLPackage. Name it BLP_Orders_Logrotate_v1. Select the tested file from the reference server, complete the wizard and wait for the Depot operation to finish.'],
    ['Inspect the payload.','Open the package editor. Check the target path, file contents, owner, group and mode. Use the Add action for the missing file. Add can also modify existing assets. Recheck that the path is still absent immediately before deployment and stop if it has appeared.']
   ],
   [
    ['Test the delivery.','Right-click the BLPackage in the Depot and choose Deploy. Name the job DJ_Orders_Logs_v1 and select only approved test targets. Run the optional Simulate phase in the lab, then stage and commit the package on a disposable test server. Verify the contents and permissions.'],
    ['Prepare a recovery step.','Record the pre-change state. For this missing-file case, plan to remove only the file introduced by this release after checking that nobody has changed it. Test that recovery and revalidate the prior configuration before the production window.']
   ],
   [
    ['Create the child jobs.','In a Jobs folder, use New → NSH Script Job for each reviewed Network Shell (NSH) check. The precheck verifies the application, the log rotation utility, the expected include directory and the absence of the file. The postcheck compares the deployed file with the reference and runs logrotate -d /etc/logrotate.conf. Confirm the new rule is included. Debug mode checks the configuration without rotating the logs.'],
    ['Order the work.','In Jobs, right-click a folder and choose New → Batch Job. Name it BJ_Orders_Master. Select the four child jobs, click OK and use Move Up or Move Down to put them in the order below. “Master” describes the parent’s role. The console object is a Batch Job.'],
    ['Set targets and limits.','For this example select Execute by server and Use the following servers for all jobs. Start with a pilot group of three approved servers. Enable Rolling Execution and set a server limit. Leave continuation after a nonzero child exit code off. Set notifications and permissions, save the job and test failure handling in the lab.'],
    ['Require a decision.','Make the validation script return a nonzero result on failure. Review per-server results and compliance findings even when the job completes. Run the remaining 25 as a separate approved execution only after all three pilots pass. A compliance finding alone does not select the next targets or provide a human approval.']
   ]
  ],
  sequence:[['NSH_Orders_Pre','Confirm prerequisites and stop if the file exists.'],['DJ_Orders_Logs_v1','Deploy the one approved file.'],['NSH_Orders_Post','Check the file and validate the effective configuration.'],['CJ_Orders_Verify','Run the template rules again and retain the results.']],
  sequenceTitle:'Child jobs in BJ_Orders_Master',
  benefit:'With three pilots complete, a rolling limit of five divides the remaining 25 into five groups. A limit of ten gives three groups of 10, 10 and 5. The limit controls how many servers can be in a group. It does not guarantee a completion time.',
  close:[
   'One reviewed package gives every target the same file. The operations team can schedule a group of servers together, see which step failed on each host and follow up on just the exceptions. The pilot limits the effect of a bad package before a larger release.',
   'After a successful rollout, the team can account for 72 servers that already passed, 28 that changed and passed, 14 outside the application scope and six still unknown. Report 100 verified Orders servers. The six unreachable machines still need an owner and a follow-up scan.',
   'Keep the package version, approved targets, per-server job results and before-and-after evidence with the change record. At the next scheduled rotation, verify that a new log receives entries and disk usage behaves as expected. A clean configuration check alone cannot prove that rotation happened.'
  ],
  question:'If one pilot fails tonight, can your team show which servers changed, which were held and what needs another check?',
  refTitle:'BMC TSSA 24.4 guides and Linux reference',handoff:'Which server change takes your team the longest?',hint:'Tell us about the workload and the size of your fleet. Please omit server names, credentials and sensitive configurations.',related:'Explore automation services'
 },
 es:{
  slug:'bmc-tssa-despliegue-en-varios-servidores',
  topic:'Automatización de servidores',category:'BMC TrueSight',time:'6 min de lectura',
  title:'¿Cuáles de estos 120 servidores necesitan un cambio?',
  deck:'Use BMC TrueSight Server Automation (TSSA) para detectar una regla de rotación de registros ausente, crear un BLPackage y probarlo en tres servidores antes de ampliar el despliegue.',
  jump:'Probar la demo de 120 servidores',
  intro:[
   'Una tienda en línea observa que los registros de pedidos están llenando los discos de varios servidores. Tras una reinstalación, algunos equipos se quedaron sin la configuración que indica a Linux cuándo rotar los registros. La ventana de cambio comienza esta noche. ¿Copiaría el archivo a los 120 equipos?',
   'En este ejemplo ficticio hay seis servidores inaccesibles y 14 sin la aplicación de pedidos. De los 100 que sí ejecutan la aplicación, 72 ya cumplen la norma. Quedan 28 candidatos. El equipo puede explicar por qué dejará intactos los otros 92.'
  ],
  environment:'Los pasos usan la consola TSSA 24.4. Empiece en un entorno de prueba con servidores registrados, agentes RSCD accesibles y un rol autorizado para gestionar plantillas, tareas y objetos del Depot. Los nombres y el proceso de aprobación son ejemplos.',
  sections:['Crear una plantilla de componentes','Preparar el BLPackage','Configurar el despliegue','Crear la tarea maestra por lotes','Probar el despliegue','Qué informar después del cambio'],
  steps:[
   [
    ['Identifique la aplicación.','En Component Templates, haga clic derecho en una carpeta y seleccione New → Component Template. Asigne el nombre CT_Orders_Logs. Añada como partes el ejecutable /opt/orders/bin/orders-api y el archivo /etc/logrotate.d/orders-api. Finalice el asistente y abra la plantilla para editarla.'],
    ['Separe el descubrimiento del cumplimiento.','Habilite ambas operaciones. En Discover, defina la firma por la presencia del ejecutable de pedidos. Deje fuera de la firma el archivo de configuración. De lo contrario podrían quedar ocultos los servidores en los que falta.'],
    ['Defina la norma.','Cree una regla que exija la existencia del archivo. Verifique el propietario, el grupo y los permisos. Aquí se esperan root, root y 0644. Compare el contenido con la referencia mediante una comprobación de solo lectura. Si falla la recopilación, clasifique el resultado como desconocido.'],
    ['Seleccione los destinos.','En Jobs, elija New → Component Discovery Job y seleccione la plantilla y el grupo de candidatos. Ejecute la tarea. Después use New → Compliance Job para los componentes descubiertos. Guarde la tarea como CJ_Orders_Verify y ejecútela sin corrección automática. Incluya en el grupo aprobado solo los servidores donde se haya confirmado la ausencia del archivo. Investigue por separado los archivos existentes con contenido inesperado.']
   ],
   [
    ['Prepare un archivo de referencia.','En un servidor de referencia, pruebe la rotación diaria con compresión y 14 rotaciones conservadas. Verifique cómo vuelve a abrirse el registro de la aplicación y cuándo se ejecuta la rotación. Seleccione únicamente /etc/logrotate.d/orders-api.'],
    ['Cree un paquete con versión.','En el Depot, haga clic derecho en la carpeta de destino y elija New → BLPackage. Use el nombre BLP_Orders_Logrotate_v1. Seleccione el archivo probado en el servidor de referencia, finalice el asistente y espere a que termine la operación.'],
    ['Revise el contenido.','En el editor, compruebe la ruta, el contenido, el propietario, el grupo y los permisos. Use Add para el archivo ausente. Esta acción puede modificar un archivo si ya existe. Compruebe antes del despliegue que la ruta sigue vacía y detenga el cambio si aparece un archivo.']
   ],
   [
    ['Pruebe la entrega.','Haga clic derecho en el BLPackage del Depot y seleccione Deploy. Asigne el nombre DJ_Orders_Logs_v1 y solo destinos de prueba aprobados. Ejecute la fase opcional Simulate en el laboratorio. Después pruebe las fases Stage y Commit en un servidor de prueba desechable. Verifique contenido y permisos.'],
    ['Prepare la recuperación.','Registre el estado inicial. En este caso, prevea retirar solo el archivo añadido por este cambio tras comprobar que nadie lo ha modificado. Pruebe la recuperación y valide la configuración anterior antes de pasar a producción.']
   ],
   [
    ['Cree las tareas secundarias.','Use Jobs → New → NSH Script Job para cada comprobación revisada de Network Shell. Antes del cambio, compruebe la aplicación, la utilidad de rotación, el directorio incluido y la ausencia del archivo. Después compare el archivo con la referencia y ejecute logrotate -d /etc/logrotate.conf. Confirme que se incluye la regla. El modo de depuración no rota los registros.'],
    ['Ordene las tareas.','En Jobs, haga clic derecho en una carpeta y elija New → Batch Job. Use el nombre BJ_Orders_Master. Seleccione las cuatro tareas, pulse OK y use Move Up o Move Down para ordenarlas como se indica abajo. Master describe su función como tarea principal. En la consola se crea un Batch Job.'],
    ['Defina destinos y límites.','Elija Execute by server y Use the following servers for all jobs. Comience con tres servidores piloto aprobados. Active Enable Rolling Execution y fije un límite. Desactive la continuación tras un código de salida distinto de cero. Defina avisos y permisos, guarde la tarea y pruebe los fallos en el laboratorio.'],
    ['Exija una decisión.','Ante un fallo, el script de validación debe devolver un código distinto de cero. Revise los resultados por servidor y los hallazgos de cumplimiento aunque la tarea termine. Ejecute los 25 restantes por separado solo si pasan los tres pilotos y se aprueba la ampliación. Un hallazgo por sí solo no selecciona destinos ni concede una aprobación.']
   ]
  ],
  sequence:[['NSH_Orders_Pre','Comprobar requisitos y detenerse si existe el archivo.'],['DJ_Orders_Logs_v1','Desplegar el único archivo aprobado.'],['NSH_Orders_Post','Verificar el archivo y la configuración efectiva.'],['CJ_Orders_Verify','Volver a evaluar la plantilla y conservar los resultados.']],
  sequenceTitle:'Tareas de BJ_Orders_Master',
  benefit:'Con tres pilotos terminados, un límite de cinco divide los 25 restantes en cinco grupos. Con un límite de diez se forman grupos de 10, 10 y 5. El límite controla el tamaño del grupo. No garantiza una duración determinada.',
  close:[
   'Un paquete revisado entrega el mismo archivo a todos los destinos. Operaciones puede programar grupos de servidores, ver en qué paso falló cada equipo y atender solo las excepciones. El piloto limita el impacto de un paquete incorrecto.',
   'Tras el despliegue, 72 servidores ya cumplían la norma, 28 se modificaron y pasaron las pruebas, 14 quedaron fuera de alcance y seis siguen sin comprobar. Informe de 100 servidores de pedidos verificados. Los seis inaccesibles todavía necesitan un responsable y otra revisión.',
   'Conserve la versión del paquete, los destinos aprobados, los resultados de cada servidor y las pruebas del estado anterior y posterior. En la próxima rotación, compruebe que el registro nuevo recibe entradas y que el uso de disco es el esperado. Una configuración válida no demuestra que se haya producido la rotación.'
  ],
  question:'Si falla un piloto esta noche, ¿puede su equipo demostrar qué servidores cambiaron, cuáles quedaron en espera y qué debe volver a comprobar?',
  refTitle:'Guías de BMC TSSA 24.4 y referencia de Linux',handoff:'¿Qué cambio en sus servidores lleva más tiempo?',hint:'Indique la carga de trabajo y el número de servidores. Omita nombres de equipos, credenciales y configuraciones confidenciales.',related:'Explorar servicios de automatización'
 }
}
