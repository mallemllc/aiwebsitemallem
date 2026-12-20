export const patchRefs=[
 [
  "Red Hat catalog",
  "Catálogo de Red Hat",
  "https://docs.helixops.ai/bin/Automation-DevSecOps/Server-Automation/TrueSight-Server-Automation/tssa244/Getting-started/Getting-started-with-patch-management/Walkthrough-Setting-up-and-managing-an-online-patch-catalog-for-Linux/"
 ],
 [
  "Linux patch analysis",
  "Análisis en Linux",
  "https://docs.helixops.ai/bin/Automation-DevSecOps/Server-Automation/TrueSight-Server-Automation/tssa244/Getting-started/Getting-started-with-patch-management/Walkthrough-Basic-Red-Hat-Linux-patch-analysis/"
 ],
 [
  "Analysis options",
  "Opciones de análisis",
  "https://docs.helixops.ai/bin/Automation-DevSecOps/Server-Automation/TrueSight-Server-Automation/tssa244/Using/Creating-and-modifying-TrueSight-Server-Automation-jobs/Panel-reference-for-Patch-Management-Jobs/Patch-analysis-job-panels/Patching-Job-Analysis-Options-for-Red-Hat-Enterprise-Linux-Oracle-Enterprise-Linux-and-SUSE-Linux-Enterprise/"
 ],
 [
  "Job results",
  "Resultados de la tarea",
  "https://docs.helixops.ai/bin/Automation-DevSecOps/Server-Automation/TrueSight-Server-Automation/tssa244/Using/Patch-management/Performing-patch-remediation/Viewing-Patching-Job-results/"
 ],
 [
  "Remediation scope",
  "Alcance de la corrección",
  "https://docs.helixops.ai/bin/Automation-DevSecOps/Server-Automation/TrueSight-Server-Automation/tssa244/Using/Patch-management/Performing-patch-remediation/Viewing-Patching-Job-results/Managing-patches-through-the-analysis-results-view/"
 ],
 [
  "Remediation jobs",
  "Tareas de corrección",
  "https://docs.helixops.ai/bin/Automation-DevSecOps/Server-Automation/TrueSight-Server-Automation/tssa244/Using/Patch-management/Performing-patch-remediation/"
 ],
 [
  "Red Hat security updates",
  "Actualizaciones de seguridad de Red Hat",
  "https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/managing_and_monitoring_security_updates/identifying-security-updates_managing-and-monitoring-security-updates"
 ]
]

export const patching={
 en:{
  slug:'bmc-tssa-linux-patch-analysis-remediation',topic:'Linux patch management',category:'BMC TSSA',time:'7 min read',
  title:'How to find and deploy missing Linux patches with BMC TSSA',
  deck:'A patch scan finds 12 gaps on 8 servers. Two more servers never answered. Decide what can ship tonight, test one machine and check what still needs work.',
  jump:'Try the 12-server patch lab',guide:'Read the walkthrough',
  sections:['Try patch analysis and remediation','Prepare the Red Hat catalog','Run an analysis without installing','Read the results two ways','Remediate an approved group','Verify the change and report exceptions'],
  intro:'A retailer has 12 Linux servers that process orders. On Friday afternoon, the operations lead has to answer two questions. Which machines need a change? Can the team finish before the next order run?',
  context:'In BMC TrueSight Server Automation (TSSA), patch analysis compares the software on each reachable server with a catalog and the rules you choose. Remediation prepares and deploys the updates. Keeping those decisions separate gives the application owner a chance to review the impact.',
  introLab:'Run the scan, then compare the three advisories with the affected servers. For a shorter window, select only LAB-01. Try all three on a second run to see where a kernel restart changes the plan.',
  demoNote:'Browser simulation with fictional RHEL 9 servers and advisories. No real patches, BMC account or server connections are involved.',
  before:'This example uses the TSSA 24.4 console and a group of RHEL 9 x86_64 systems. Confirm support for your exact OS and agent versions. Start with a test environment, reachable RSCD agents, appropriate role mappings and access to the required Red Hat content.',
  catalog:[
   ['Define the baseline.','An approved baseline is the set of updates you want to check. Record the OS release, architecture, repository channels, advisory list and cutoff date. Keep a copy of the resolved list if you use a dynamic patch smart group.'],
   ['Create or refresh the catalog.','In the Depot, right-click the destination folder and choose New > Patch Catalog > Red Hat Linux Patch Catalog. Choose an online source or an approved offline repository. Set the repository location and filters for the release and architecture.'],
   ['Check the catalog update.','Run the catalog update, inspect its job log and record the successful refresh time. Confirm the expected errata and RPMs are present and the payloads can be obtained for deployment. An empty result against stale metadata gives little assurance.']
  ],
  analysis:[
   ['Create the job.','Right-click the catalog and choose Analyze Using This Catalog. Name the Patching Job PJ_Orders_RHEL9_Review. Confirm the selected catalog and choose the approved server group on the Targets panel.'],
   ['Choose the analysis mode.','Use Update Mode for newer versions of installed RPMs. For a security-only review, evaluate RHEL Security Mode. Install Mode can propose packages absent from the server. Reserve it for a deliberately scoped installation.'],
   ['Set the scope.','In Analysis Options, include the approved errata or smart group and review exclusions. An exclusion takes precedence. For exact package versions, review By Complete Package Name. A name-only selection can bring in a later release.'],
   ['Run analysis first.','On Remediation Options, clear Create remediation artifacts. Save and execute the job. Record its run ID, time, target list and filters so you can repeat the check after deployment.']
  ],
  read:'Right-click the Patching Job, choose Show Results and expand the run and its analysis result. Check how many targets were scanned before counting missing updates.',
  views:[
   ['Object View','Start with an advisory or RPM. Which machines need it? In the lab, LAB-01 affects four servers. An advisory can cover several RPMs, so count the units consistently.'],
   ['Server View','Start with a machine. Which errata and RPMs does it need? Review failed and warning targets separately. A successful analysis means the check ran. It may still have found missing updates.']
  ],
  math:'The lab counts a finding once for each missing advisory on each server. Three advisories each affect four servers. That makes 12 findings across eight machines because several machines need two updates. Two other servers already meet the baseline. The last two could not be assessed.',
  scope:'Check the scope before choosing Remediate All Servers. This command covers the missing patches and targets in the selected analysis run. For a pilot, first create a separate run limited to the approved pilot and updates. Repeat that approach for each later group.',
  remediate:[
   ['Plan the pilot.','Choose a representative host. Record versions and test the recovery plan. Confirm space for staging and /boot, package dependencies, service capacity and any restart approval. Pause new work on the host and let active orders finish.'],
   ['Prepare remediation.','Open Show Results for the scoped run. Right-click Server View and select Remediate All Servers. In the remediation wizard, choose the Depot and Jobs folders. Review the generated BLPackages and Deploy Job or jobs, including dependency changes, schedule, logging and reboot options.'],
   ['Deploy and check.','Use the approved window. Review simulation and staging results where configured, then commit the change. Stop on a failed precheck or unexpected transaction. If space is insufficient, resolve it with the owner, recheck and retry only the affected target.'],
   ['Expand in small groups.','Restart affected services or reboot as required. Check the running version and submit a test order before returning the host to service. Release the next approved group only after the pilot passes. The lab uses groups of up to three as an example.']
  ],
  verify:'Rerun the original full analysis with the same catalog content, filters and targets. Reconcile the before and after results. If the catalog has changed, separate newly published advisories from the original findings. Keep a record of any machines that were unreachable.',
  commands:'On a RHEL 9 test server, these read-only checks help explain a difference between TSSA and the host. DNF uses the enabled repositories on that host. Its results can differ from a filtered TSSA catalog.',
  after:'Compare the installed kernel packages with the running kernel for a conventional kernel update. A package can be installed while the previous kernel is still running. Also confirm application health and any required service restarts.',
  recovery:'If a health check fails, stop further groups and keep the affected host out of service. Use the recovery procedure tested for that workload, such as booting an approved previous kernel or restoring a known-good image. Recheck the service and patch state before resuming.',
  close:'With all three advisories applied, the lab ends with 10 verified servers out of 12. Assign the two unassessed servers to an owner with a retry time. Attach the exported results, job IDs, restart evidence and exceptions to the change record.',
  question:'Could you show which servers still need attention after your next maintenance window?',
  handoff:'What makes your patch window difficult?',hint:'Tell us how many Linux servers you manage and how long the application can run at reduced capacity. Please omit private hostnames and credentials.',related:'Explore automation services',previous:'How to build and deploy your own RPM'
 },
 es:{
  slug:'bmc-tssa-analisis-remediacion-parches-linux',topic:'Gestión de parches Linux',category:'BMC TSSA',time:'7 min de lectura',
  title:'Cómo detectar e instalar los parches que faltan en Linux con BMC TSSA',
  deck:'Un análisis detecta 12 incidencias en 8 servidores. Otros dos no responden. Decida qué instalar hoy, pruebe un equipo y compruebe qué queda pendiente.',
  jump:'Probar con 12 servidores',guide:'Leer la guía',
  sections:['Probar el análisis y la corrección','Preparar el catálogo de Red Hat','Analizar sin instalar','Interpretar las dos vistas','Aplicar parches a un grupo autorizado','Verificar y registrar excepciones'],
  intro:'Una tienda procesa pedidos en 12 servidores Linux. El viernes por la tarde, el responsable de operaciones debe responder a dos preguntas. ¿Qué equipos necesitan cambios? ¿Hay tiempo para terminarlos antes del siguiente ciclo de pedidos?',
  context:'En BMC TrueSight Server Automation (TSSA), el análisis compara el software de cada servidor accesible con el catálogo y los criterios elegidos. La remediación prepara y distribuye las actualizaciones. Separar estos pasos permite al responsable de la aplicación revisar el impacto.',
  introLab:'Ejecute el análisis y compare los tres avisos con los servidores afectados. Si dispone de poco tiempo, seleccione solo LAB-01. Repita con los tres avisos para ver cómo afecta al plan el reinicio del kernel.',
  demoNote:'Simulación en el navegador con servidores RHEL 9 y avisos ficticios. No usa parches reales ni se conecta a BMC o a servidores.',
  before:'El ejemplo utiliza TSSA 24.4 con equipos RHEL 9 x86_64. Confirme la compatibilidad de sus versiones del sistema y del agente. Empiece en un entorno de prueba con agentes RSCD accesibles, roles adecuados y acceso al contenido necesario de Red Hat.',
  catalog:[
   ['Defina la referencia.','Anote las actualizaciones aprobadas, la versión de Linux, la arquitectura, los canales del repositorio y la fecha de corte. Si usa un grupo dinámico, conserve la lista de avisos que contenía al ejecutar el análisis.'],
   ['Cree o actualice el catálogo.','En Depot, haga clic derecho en la carpeta y elija New > Patch Catalog > Red Hat Linux Patch Catalog. Seleccione una fuente en línea o un repositorio sin conexión autorizado. Configure la ubicación y los filtros de versión y arquitectura.'],
   ['Compruebe la actualización.','Actualice el catálogo, revise el registro de ejecución y anote la hora del último resultado correcto. Compruebe que figuren los avisos y RPM esperados y que se puedan obtener los archivos. Los metadatos antiguos pueden ocultar carencias.']
  ],
  analysis:[
   ['Cree la tarea.','Haga clic derecho en el catálogo y elija Analyze Using This Catalog. Llame a la tarea PJ_Orders_RHEL9_Review. Confirme el catálogo y seleccione el grupo autorizado en Targets.'],
   ['Elija el modo.','Use Update Mode para buscar versiones posteriores de RPM instalados. Para una revisión de seguridad, evalúe Security Mode en RHEL. Install Mode puede proponer paquetes que no están instalados. Resérvelo para instalaciones con un alcance definido.'],
   ['Limite el alcance.','En Analysis Options, incluya los avisos o el grupo aprobado y revise las exclusiones, que tienen prioridad. Para versiones concretas, revise By Complete Package Name. Si selecciona solo el nombre, podría incluir una versión posterior.'],
   ['Ejecute primero el análisis.','En Remediation Options desmarque Create remediation artifacts. Guarde y ejecute la tarea. Registre el identificador, la hora, los destinos y los filtros para repetir la comprobación al terminar.']
  ],
  read:'Haga clic derecho en la tarea, seleccione Show Results y expanda la ejecución y su resultado de análisis. Compruebe la cantidad de equipos analizados antes de contar los parches pendientes.',
  views:[
   ['Object View','Empiece por un aviso o RPM. ¿Qué equipos lo necesitan? LAB-01 afecta a cuatro servidores. Un aviso puede abarcar varios RPM, por lo que conviene usar la misma unidad al contar.'],
   ['Server View','Empiece por un servidor. ¿Qué avisos y RPM le faltan? Revise por separado los fallos y las advertencias. Un análisis correcto puede detectar actualizaciones pendientes.']
  ],
  math:'El laboratorio cuenta una incidencia por aviso pendiente en cada servidor. Tres avisos afectan a cuatro servidores cada uno. Son 12 incidencias en ocho equipos porque algunos necesitan dos actualizaciones. Otros dos equipos ya cumplen los requisitos y dos quedaron sin evaluar.',
  scope:'Revise el alcance antes de elegir Remediate All Servers. La opción abarca los parches pendientes y los equipos de la ejecución seleccionada. Cree primero un análisis limitado al piloto y a las actualizaciones aprobadas. Repita el proceso con cada grupo posterior.',
  remediate:[
   ['Prepare el piloto.','Elija un equipo representativo. Anote las versiones y pruebe el plan de recuperación. Revise espacio temporal, /boot, dependencias, capacidad del servicio y autorizaciones de reinicio. Pause la entrada de nuevos pedidos y deje que terminen los actuales.'],
   ['Prepare la corrección.','Abra Show Results de la ejecución limitada. Haga clic derecho en Server View y seleccione Remediate All Servers. Elija las carpetas de Depot y Jobs. Revise los BLPackages y las tareas de despliegue que se generen, las dependencias, el horario, los registros y los reinicios.'],
   ['Instale y compruebe.','Durante la ventana aprobada, revise la simulación y la preparación si están configuradas. Ejecute Commit. Deténgase si falla un control previo o aparece una operación inesperada. Si falta espacio, resuélvalo con el responsable, compruebe y repita solo en el equipo afectado.'],
   ['Amplíe por grupos pequeños.','Reinicie servicios o equipos según corresponda. Verifique la versión en ejecución y pruebe un pedido antes de reincorporar el servidor. Autorice el grupo siguiente solo tras validar el piloto. El ejemplo usa grupos de hasta tres equipos.']
  ],
  verify:'Repita el análisis completo con el mismo contenido del catálogo, filtros y destinos. Compare los resultados iniciales y finales. Si cambió el catálogo, separe los avisos nuevos de los originales. Registre los equipos sin conexión.',
  commands:'En un servidor RHEL 9 de prueba, estas consultas de solo lectura ayudan a explicar diferencias. DNF consulta los repositorios habilitados en ese equipo. Sus resultados pueden diferir de un catálogo filtrado de TSSA.',
  after:'En una actualización convencional del kernel, compare los paquetes instalados con el kernel en ejecución. El anterior puede seguir activo tras la instalación. Verifique también la aplicación y los reinicios de servicios necesarios.',
  recovery:'Si falla una prueba, detenga los grupos siguientes y mantenga el equipo fuera de servicio. Use el procedimiento probado para esa aplicación, como arrancar con el kernel anterior aprobado o restaurar una imagen verificada. Compruebe de nuevo el servicio y los parches antes de continuar.',
  close:'Con los tres avisos aplicados, el laboratorio termina con 10 de 12 servidores verificados. Asigne un responsable y una hora de reintento a los dos pendientes de evaluación. Adjunte al registro del cambio el informe, los identificadores, las pruebas de reinicio y las excepciones.',
  question:'¿Podría demostrar qué equipos siguen pendientes después de la próxima ventana de mantenimiento?',
  handoff:'¿Qué dificulta su ventana de mantenimiento?',hint:'Indique cuántos servidores Linux administra y cuánto tiempo puede operar la aplicación con capacidad reducida. Omita nombres internos y credenciales.',related:'Servicios de automatización',previous:'Cómo crear y desplegar su propio RPM'
 }
}
