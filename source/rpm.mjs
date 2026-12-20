export const rpmStory={
 en:{
  slug:'build-rpm-deploy-bmc-tssa',topic:'Linux packaging',category:'BMC TSSA',time:'8 min read',
  title:'How to build an RPM from scratch and deploy it with BMC TSSA',
  deck:'Turn a disk check into a versioned Linux command. Then try a rollout across 24 servers and decide what to do when a pilot reports 94% disk usage.',
  jump:'Try the RPM lab',kit:'Download the lab files',guide:'Build it yourself',
  lead:'At 2 a.m. the Orders team gets a disk alert. Three servers have three different copies of the same diagnostic script. Which one produced the alert? Could the team restore the previous version before the next shift?',
  why:'An RPM gives Linux a record of the version, files and dependencies it manages. BMC TrueSight Server Automation (TSSA) delivers that release to approved machines and records each job result. The two records answer different questions. What is installed now? What happened during the change?',
  sections:['Try a 24-server rollout','Write the Linux command','Create the SPEC file','Build and inspect the RPM','Test a signed release','Deploy through BMC TSSA','Verify results and recover'],
  about:'We built the RPM with RPM 4.20.1 on Debian using the source and SPEC below. The walkthrough targets RHEL 9. The browser simulates the build decisions and TSSA jobs on fictional servers. It runs no shell commands and connects to no infrastructure.',
  note:'The ZIP contains the source, SPEC, test script, checksums and an unsigned sample RPM for inspection only. Rebuild and sign your own release before deployment.',
  setup:'Use a disposable RHEL 9 lab with GNU coreutils and a fresh build account. Have an administrator install the build tools. Run the rest of the build as that regular user in Bash. Start with an empty workspace to protect existing files.',
  source:'Save this script as SOURCES/orders-logcheck. It reads the percentage used on the filesystem containing /var/log. If that directory shares the root filesystem, the number includes other files on the same volume.',
  meaning:'Exit 0 means usage is below 90%. Exit 1 flags 90% or more. Exit 2 signals a missing or unreadable result. The check never deletes logs. The 90% threshold is an example for this lab.',
  spec:'Save the following as SPECS/orders-logcheck.spec. Source0 points to the single file you just created. There is no archive to unpack or code to compile. LicenseRef-Internal is an example label. Replace it with the applicable license for your software.',
  fields:[
   ['Version and Release','1.0.0 identifies the program. If you fix only the packaging, keep that version and increment Release. When the program changes, increase Version and restart Release at 1.'],
   ['BuildArch and Requires','The script has no CPU-specific code, so it is noarch. It still needs a shell and GNU df. Confirm that the target provides both.'],
   ['%install and %files','The first stages a 0755 executable under the temporary build root. The second records its final path. A typo here can fail the build.'],
   ['%check','Fail the build if the staged file cannot execute or if the reported version differs from the SPEC. The test does not depend on the build machine’s available space.']
  ],
  build:'From ~/rpmbuild, build the source RPM and the installable RPM together. Query the file before installing anything. If you downloaded the ZIP, you can also run sh tests/check.sh from its extracted directory to test the threshold with sample readings.',
  inspect:'Look for one root-owned executable at /usr/bin/orders-logcheck, mode 0755, and requirements for /bin/sh and /usr/bin/df. The scriptlet query should be empty. Archive the .src.rpm from SRPMS with the release record. Promote the reviewed .noarch.rpm.',
  signed:'Send the reviewed binary through your organization’s signing process. On a disposable target, place the signed copy in the current directory. Check the signature against your approved signing key and compare the digest with the approved release record. Stop if the signature is missing, untrusted or invalid. A digest alone cannot identify the publisher.',
  lab:'After verification, test a fresh installation and an upgrade from the prior release on separate lab systems. Review DNF’s proposed transaction. Investigate unexpected removals or dependencies before continuing.',
  verify:'Expect orders-logcheck-1.0.0-1.noarch from rpm -q, no differences from rpm -V and orders-logcheck 1.0.0 from --version. Capture the status of each check in your job. The final echo shows the disk check’s exit code only. A valid package can still report a full filesystem.',
  deploy:'This example uses the TSSA 24.4 console. One RPM can be deployed as a Software Deploy Job. Use a BLPackage when several related objects must travel together. The names and approval gates below are examples. Set up the entire sequence before running it so that each server receives the package once.',
  jobs:[
   ['Inventory the targets.','Check RSCD agent connectivity, role mappings, OS compatibility, dependencies and space for staging. Query the installed package and verify its files. Investigate an unowned file at the target path or a modified installation separately. Compare full RPM versions, including epoch where present.'],
   ['Add the signed RPM to the Depot.','Right-click a Depot folder, choose New > Software and select the RPM type. Select the binary RPM and Upload source to File Server. Name it Orders_Logcheck_1_0_0_1. Review the generated unattended commands for both first install and upgrade. Make sure required dependencies are available.'],
   ['Create the Software Deploy Job.','Right-click that Depot item and choose Deploy. Name the job DJ_Orders_Logcheck. Select only the two pilot servers, one new install and one upgrade. Configure the optional Simulate phase for a dry run. Review its results before scheduling Stage to transfer the files and Commit to install the RPM in the pilot batch.'],
   ['Order the checks for each server.','In Jobs, create precheck and postcheck NSH Script Jobs. Create a Batch Job named BJ_Orders_Logcheck and order the tasks as precheck, Deploy Job and postcheck. Choose Execute by server and Use the following servers for all jobs. Run the batch on the pilot pair first. Record each check and return a failure if a required check fails.'],
   ['Approve a separate run.','Review both pilot results before releasing the remaining approved targets. Enable Rolling Execution on the Batch Job and set the limit. Seven at a time gives two groups of seven here. The demo steps through each group manually. TSSA can advance automatically, so use separate runs if each group needs human approval.']
  ],
  close:[
   'In this example, 8 servers need a first install and 8 need an upgrade. Five already pass. One has a newer release and two are unreachable. A clean rollout leaves 21 verified at the requested release. Record the newer version separately and retry inventory for the two unreachable servers.',
   'If the pilot returns 1 with a 94% reading, the new tool has found a real capacity problem in the scenario. Hold the next group, involve the storage owner and rerun the check after capacity is restored. Reinstalling the RPM would leave disk usage unchanged.',
   'If the package itself is faulty, stop the rollout. For a new installation, review dependencies before removing it. For an upgrade, use the tested downgrade procedure with the previously approved signed RPM. Verify the earlier state and application health. Keep the package digest, before and after versions, job IDs, exceptions and approvals with the change record.'
  ],
  quote:'When an alert arrives, can your team show which version ran on each server and which machines still need a follow-up?',
  handoff:'Which Linux release would you like to automate?',hint:'Tell us about your Linux versions, the size of your fleet and your current release process. Leave out credentials and private server names.',
  related:'Explore automation services',previous:'How a Batch Job coordinates 120 servers'
 },
 es:{
  slug:'crear-rpm-desplegar-bmc-tssa',topic:'Paquetes Linux',category:'BMC TSSA',time:'8 min de lectura',
  title:'Cómo crear un RPM desde cero y desplegarlo con BMC TSSA',
  deck:'Convierta una comprobación de disco en un comando de Linux con versión propia. Pruebe el despliegue en 24 servidores y decida qué hacer cuando un piloto indique un uso del 94%.',
  jump:'Probar el laboratorio RPM',kit:'Descargar los archivos',guide:'Crear el paquete',
  lead:'A las dos de la mañana, el equipo de pedidos recibe una alerta de disco. Tres servidores tienen tres copias distintas del mismo script. ¿Qué versión generó la alerta? ¿Podrían recuperar la anterior antes del cambio de turno?',
  why:'El RPM permite consultar en Linux la versión, los archivos y las dependencias. BMC TrueSight Server Automation (TSSA) distribuye esa versión a los servidores autorizados y registra cada resultado. ¿Qué hay instalado ahora? ¿Qué pasó durante el cambio? Cada registro responde a una pregunta.',
  sections:['Probar con 24 servidores','Escribir el comando de Linux','Crear el archivo SPEC','Construir y revisar el RPM','Probar una versión firmada','Desplegar con BMC TSSA','Verificar y recuperar'],
  about:'Generamos el paquete con RPM 4.20.1 en Debian usando el código y el SPEC de esta guía. Los pasos están pensados para RHEL 9. El navegador simula la creación y las tareas de TSSA con servidores ficticios. No ejecuta comandos ni accede a su infraestructura.',
  note:'El ZIP incluye el código, el SPEC, pruebas, sumas de verificación y un RPM sin firmar solo para inspección. Genere y firme su propia versión antes de desplegarla.',
  setup:'Use un laboratorio desechable con RHEL 9, GNU coreutils y una cuenta de compilación nueva. Pida a un administrador que instale las herramientas. Ejecute los demás pasos de construcción en Bash con su usuario sin privilegios y un directorio vacío.',
  source:'Guarde este script como SOURCES/orders-logcheck. Mide el uso del sistema de archivos que contiene /var/log. Si ese directorio comparte el volumen raíz, el porcentaje incluye otros archivos del mismo volumen.',
  meaning:'El código 0 indica un uso inferior al 90%. El código 1 indica un uso del 90% o más. El 2 indica que no se obtuvo una lectura fiable. La herramienta nunca elimina registros. El 90% es un umbral de ejemplo.',
  spec:'Guarde el texto como SPECS/orders-logcheck.spec. Source0 identifica el único archivo de origen. No hay que descomprimir ni compilar nada. LicenseRef-Internal es una etiqueta de ejemplo. Utilice la licencia aplicable a su programa.',
  fields:[
   ['Version y Release','1.0.0 identifica el programa. Si solo corrige el empaquetado, incremente Release. Cuando cambie el programa, aumente Version y reinicie Release en 1.'],
   ['BuildArch y Requires','El script es noarch porque no depende de un procesador concreto. Compruebe que cada equipo tenga un intérprete de comandos y GNU df.'],
   ['%install y %files','La primera sección coloca el ejecutable con permisos 0755 en el directorio temporal de construcción. La segunda registra la ruta final. Un error en esa ruta puede impedir la creación.'],
   ['%check','La construcción falla si el archivo no se puede ejecutar o si la versión difiere del SPEC. La prueba es independiente del espacio disponible en la máquina de construcción.']
  ],
  build:'Desde ~/rpmbuild, genere el RPM de origen y el instalable. Consulte el archivo antes de instalarlo. Si descargó el ZIP, ejecute sh tests/check.sh en la carpeta extraída para probar el umbral con datos simulados.',
  inspect:'Compruebe que el único ejecutable sea /usr/bin/orders-logcheck, propiedad de root y con permisos 0755. Busque /bin/sh y /usr/bin/df entre los requisitos. No debe haber scripts de instalación. Archive el .src.rpm de SRPMS con el registro del cambio. Distribuya el .noarch.rpm revisado.',
  signed:'Firme el binario según el procedimiento de su organización. En un servidor de prueba, coloque la copia firmada en el directorio actual. Compruebe que la clave esté aprobada y que el resumen coincida con el registro autorizado. Deténgase si falta la firma, es inválida o no es de confianza. El resumen por sí solo no identifica al autor.',
  lab:'Tras verificar la firma, pruebe una instalación nueva y una actualización en equipos de laboratorio distintos. Revise la transacción que propone DNF e investigue cualquier eliminación o dependencia inesperada.',
  verify:'Espere orders-logcheck-1.0.0-1.noarch al ejecutar rpm -q, ninguna diferencia con rpm -V y orders-logcheck 1.0.0 con --version. Registre el estado de cada comprobación en la tarea. El último echo solo muestra el código de salida del control de disco. El paquete puede estar bien instalado y el disco seguir lleno.',
  deploy:'El ejemplo usa TSSA 24.4. Un solo RPM se puede distribuir mediante una Software Deploy Job. Un BLPackage permite agrupar varios objetos relacionados. Los nombres y las aprobaciones son ejemplos. Configure la secuencia completa antes de ejecutarla para instalar una sola vez por servidor.',
  jobs:[
   ['Revise los servidores.','Compruebe la conectividad del agente RSCD, las asignaciones de roles, el sistema operativo, las dependencias y el espacio temporal. Consulte la versión instalada y verifique sus archivos. Investigue por separado archivos sin propietario RPM o instalaciones modificadas. Compare las versiones completas, incluido el campo epoch cuando corresponda.'],
   ['Añada el RPM firmado al Depot.','En una carpeta de Depot, haga clic derecho, seleccione New > Software y elija RPM. Seleccione el binario y Upload source to File Server. Llámelo Orders_Logcheck_1_0_0_1. Revise los comandos de instalación y actualización sin intervención y confirme que las dependencias estén disponibles.'],
   ['Cree la Software Deploy Job.','Haga clic derecho en el paquete y elija Deploy. Llame a la tarea DJ_Orders_Logcheck. Seleccione dos pilotos, uno sin paquete y otro con una versión anterior. Configure la fase opcional Simulate. Revise el resultado antes de programar Stage para transferir los archivos y Commit para instalar el RPM en el lote piloto.'],
   ['Ordene las tareas por servidor.','En Jobs, cree dos NSH Script Jobs para los controles previos y posteriores. Cree la Batch Job BJ_Orders_Logcheck y ordene las tareas de comprobación previa, despliegue y comprobación posterior. Elija Execute by server y Use the following servers for all jobs. Ejecute el lote solo en los dos pilotos. Registre los resultados y devuelva un error si falla una comprobación obligatoria.'],
   ['Autorice una ejecución separada.','Revise ambos pilotos antes de habilitar los demás equipos. Active Enable Rolling Execution en la Batch Job y defina el límite. Siete equipos por grupo dan dos grupos de siete. La simulación avanza manualmente. TSSA puede avanzar automáticamente. Si cada grupo requiere aprobación, use ejecuciones separadas.']
  ],
  close:[
   'Ocho servidores necesitan instalación, ocho una actualización y cinco ya cumplen los requisitos. Uno tiene una versión posterior y dos son inaccesibles. Al final habrá 21 equipos verificados con la versión solicitada. Registre aparte el equipo más reciente y vuelva a consultar los dos inaccesibles.',
   'Si el piloto devuelve 1 con un uso del 94%, la herramienta ha detectado un problema de capacidad. Pause el despliegue, avise al responsable de almacenamiento y repita la prueba tras restaurar la capacidad. Reinstalar el RPM dejaría el disco igual.',
   'Si falla el paquete, detenga el despliegue. Revise las dependencias antes de eliminar una instalación nueva. Para una actualización, restaure el RPM firmado anterior según el procedimiento probado. Verifique el estado anterior y la aplicación. Conserve el resumen del paquete, las versiones, los identificadores de tareas, las excepciones y las aprobaciones.'
  ],
  quote:'¿Puede su equipo demostrar qué versión se ejecutó en cada servidor y cuáles aún requieren atención?',
  handoff:'¿Qué despliegue de Linux desea automatizar?',hint:'Indique sus versiones de Linux, la cantidad de servidores y el proceso actual. Omita credenciales y nombres privados de equipos.',
  related:'Servicios de automatización',previous:'Cómo coordinar 120 servidores con una Batch Job'
 }
}
