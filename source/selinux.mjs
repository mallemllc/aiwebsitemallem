const docs='https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/using_selinux/'
export const sources=[
  ['Red Hat • SELinux basics','Red Hat • Fundamentos de SELinux',docs+'getting-started-with-selinux_using-selinux'],
  ['Red Hat • Investigating denials','Red Hat • Diagnóstico de denegaciones',docs+'troubleshooting-problems-related-to-selinux_using-selinux'],
  ['Red Hat • Custom policy','Red Hat • Políticas personalizadas',docs+'writing-a-custom-selinux-policy_using-selinux'],
  ['OWASP • Prompt injection','OWASP • Inyección de instrucciones','https://genai.owasp.org/llmrisk/llm01-prompt-injection/'],
  ['OWASP • Excessive agency','OWASP • Exceso de autonomía','https://genai.owasp.org/llmrisk/llm062025-excessive-agency/']
]
export const security={
 en:{
  slug:'selinux-policy-for-ai',
  topic:'Linux security',category:'AI agents',
  title:'Can SELinux keep an AI assistant from rewriting an invoice?',
  deck:'Your finance team wants an assistant to read invoices and draft summaries. Who makes sure it leaves the originals alone?',
  intro:[
   'Imagine a supplier disputes an amount. Your team needs the original invoice, exactly as it arrived. You know the AI assistant was told to save its summary separately. What would stop the software from overwriting the original?',
   'On Linux, SELinux can enforce a read-only rule for the originals. The key is to apply it to the process that actually opens the file. That might be a document tool running on your server, even if the AI model runs in the cloud.'
  ],
  sections:['What is an SELinux policy?','Why AI changes the risk','Which control should stop the action?','When do you need a custom policy?','How to prove the restriction works'],
  basics:[
   'Security-Enhanced Linux (SELinux) gives the Linux kernel a second way to check access. Ordinary Linux permissions check the account running a program. SELinux can also check what that particular program is allowed to do. This is called mandatory access control.',
   'An SELinux policy is the set of rules the kernel uses to allow or deny access. The security label on a running process identifies its domain. The label on a file identifies its type. The kernel checks whether the domain can perform the requested action on that type of file.',
   'In enforcing mode, SELinux blocks an operation if the policy does not allow it. In permissive mode, SELinux can log the same denial while letting the operation proceed.',
   'Start by giving the service account only the permissions it needs. Why add a policy? Suppose someone later grants the account write access through a shared group. With the right labels and SELinux enforcing the policy for this service, the reader still cannot alter the originals. It can write summaries in a separate folder.'
  ],
  ai:[
   'An invoice can contain text that the model mistakes for an instruction. This is a form of indirect prompt injection. If the assistant can call a file tool, a bad suggestion could become a real attempt to change a file.',
   'SELinux cannot spot a misleading prompt or tell you whether a summary is accurate. It checks the operation the tool attempts. The same restriction also protects the original if a developer accidentally points the summary writer at the input folder.'
  ],
  exercise:'Open each example to see who should enforce the decision. This fictional design assumes a confined Linux service, separate labels for originals and drafts, and a remote payment system.',
  cases:[
   ['Read an assigned invoice','Allow','The application verifies the user’s assignment. Linux permissions and SELinux allow the reader to open the approved input file.'],
   ['Save a draft summary','Allow','The reader can create a file in a separate output folder. The application controls who can view the draft.'],
   ['Overwrite or replace the original','Block','Deny writes to the original file. Also restrict changes to its directory so the reader cannot delete, rename or replace the original.'],
   ['Read a different customer’s invoice','Block','If both files have the same label and the same process can read them, that SELinux rule cannot tell which customer is signed in. The application must verify access to each invoice.'],
   ['Approve a payment through an API','Block','Leave the approval tool out of the assistant. Give its service identity no approval rights. The payment system must enforce authorization even if a request reaches it.']
  ],
  decision:[
    ['Start with the policy you already have.','On Red Hat Enterprise Linux, many packaged services come with policy rules. Check the running process. A service can run unconfined even when the system is in enforcing mode.'],
    ['Investigate a denial before adding a rule.','If the reader stops working after a folder move, check the file labels, service settings and supported SELinux options first. A denial records an attempt. It does not establish a business need.'],
    ['Write a custom policy when a gap remains.','An in-house document reader may need its own domain if the existing policy cannot isolate it. Define the operations it needs, review the rules and test them after upgrades.']
  ],
  proof:[
   'In a test environment, run the real service against fictional invoices. Confirm it can read an assigned invoice and save a draft. Then verify that attempts to overwrite, rename and delete the original fail. Check that the original still exists and its contents are unchanged.',
   'Ask the Linux team for the process domain, the file labels and a matching SELinux audit denial. A generic “permission denied” message alone cannot tell you which control stopped the change. Test customer access and payment approval separately in the application.'
  ],
  question:'If the assistant makes the wrong request tomorrow, which system will refuse it, and what evidence will we have?',
  sources:'Further reading',time:'4 min read',handoff:'What should your AI service be able to do?',hint:'Tell us one action the service needs and one it must never perform. Please leave out credentials and confidential details.',
  related:'Explore infrastructure automation',study:'Review the access decisions'
 },
 es:{
  slug:'politica-selinux-para-ia',
  topic:'Seguridad en Linux',category:'Agentes de IA',
  title:'¿Puede SELinux impedir que un asistente de IA modifique una factura?',
  deck:'Su equipo de finanzas quiere que un asistente lea facturas y redacte resúmenes. ¿Quién garantiza que los originales queden intactos?',
  intro:[
   'Imagine que un proveedor cuestiona un importe. Su equipo necesita la factura original tal como llegó. Al asistente se le indicó que guardara el resumen por separado. ¿Puede demostrar que el software no podía sobrescribir el original?',
   'En Linux, SELinux puede imponer esa restricción. La clave es aplicarla al proceso que abre el archivo. Puede ser una herramienta de gestión documental que se ejecuta en su servidor, aunque el modelo de IA esté en la nube.'
  ],
  sections:['¿Qué es una política de SELinux?','Cómo cambia el riesgo con la IA','¿Qué control debe impedir cada acción?','¿Cuándo hace falta una política propia?','Cómo comprobar que la restricción funciona'],
  basics:[
   'Security-Enhanced Linux (SELinux) permite que el núcleo de Linux haga una segunda comprobación. Los permisos habituales tienen en cuenta la cuenta que ejecuta el programa. SELinux también puede comprobar qué puede hacer ese programa en particular. Es lo que se conoce como control de acceso obligatorio.',
   'Una política es el conjunto de reglas que aplica el núcleo. En una configuración habitual, el proceso del servicio se ejecuta en un dominio y los archivos se identifican por su tipo. El núcleo comprueba si el dominio puede realizar la acción solicitada sobre ese tipo de archivo.',
   'En modo enforcing, SELinux bloquea la operación si la política no la permite. En modo permisivo puede registrar la misma denegación y dejar que la operación se realice.',
   'Conceda a la cuenta del servicio solo los permisos necesarios. ¿Para qué añadir una política? Imagine que después alguien concede a la cuenta permiso de escritura a través de un grupo compartido. Con las etiquetas correctas y SELinux aplicando la política al servicio, el lector sigue sin poder modificar los originales. Puede guardar resúmenes en otra carpeta.'
  ],
  ai:[
   'Una factura puede incluir texto que el modelo interprete por error como una instrucción. Es una forma de inyección indirecta de instrucciones. Si el asistente puede utilizar una herramienta de archivos, la sugerencia podría convertirse en un intento real de modificar un archivo.',
   'SELinux no detecta una instrucción engañosa ni evalúa la exactitud de un resumen. Comprueba la operación que intenta realizar la herramienta. La misma restricción protege el original si, por error, un desarrollador configura la carpeta de entrada como destino de los resúmenes.'
  ],
  exercise:'Abra cada ejemplo para ver dónde se aplica el control. Este diseño ficticio supone un servicio de Linux confinado, etiquetas distintas para originales y borradores y un sistema de pagos remoto.',
  cases:[
   ['Leer una factura asignada','Permitir','La aplicación comprueba la asignación del usuario. Los permisos de Linux y SELinux permiten al lector abrir el archivo autorizado.'],
   ['Guardar un borrador del resumen','Permitir','El lector puede crear un archivo en una carpeta de salida independiente. La aplicación controla quién puede ver el borrador.'],
   ['Sobrescribir o sustituir el original','Bloquear','Impida la escritura sobre el original. Restrinja también los cambios en el directorio para impedir que el lector elimine, cambie de nombre o sustituya la factura.'],
   ['Leer una factura de otro cliente','Bloquear','Si los dos archivos comparten etiqueta y el proceso puede leerlos, esa regla de SELinux no distingue qué cliente ha iniciado sesión. La aplicación debe comprobar el acceso a cada factura.'],
   ['Aprobar un pago mediante una API','Bloquear','No ofrezca al asistente la herramienta de aprobación ni conceda ese permiso a su cuenta de servicio. El sistema de pagos debe comprobar la autorización de cualquier solicitud que reciba.']
  ],
  decision:[
    ['Revise primero la política instalada.','En Red Hat Enterprise Linux muchos servicios incluyen reglas. Compruebe el proceso en ejecución. Incluso con SELinux en modo enforcing puede haber servicios sin confinar.'],
    ['Investigue cada denegación antes de añadir reglas.','Si el lector deja de funcionar al mover una carpeta, compruebe las etiquetas, la configuración del servicio y las opciones de SELinux. Un intento de acceso no demuestra que haya una necesidad legítima.'],
    ['Cree una política propia si sigue habiendo una carencia.','Un lector desarrollado internamente puede requerir su propio dominio si la política existente no lo aísla. Defina las operaciones necesarias, revise las reglas y pruébelas después de las actualizaciones.']
  ],
  proof:[
   'En un entorno de pruebas, ejecute el servicio real con facturas ficticias. Compruebe que puede leer una factura asignada y guardar un borrador. Verifique que los intentos de sobrescribir, renombrar y eliminar el original fallen. Confirme que la factura sigue en su sitio y que su contenido permanece intacto.',
   'Pida al equipo de Linux el dominio del proceso, las etiquetas de los archivos y el registro de auditoría de SELinux que corresponda a la denegación. El mensaje «permiso denegado» por sí solo no identifica el control que actuó. Pruebe por separado el acceso de los clientes y la aprobación de pagos en la aplicación.'
  ],
  question:'Si mañana el asistente solicita una acción indebida, ¿qué sistema la rechazará y cómo podremos demostrarlo?',
  sources:'Para saber más',time:'4 min de lectura',handoff:'¿Qué debe poder hacer su servicio de IA?',hint:'Indíquenos una acción necesaria y otra que el servicio nunca deba realizar. Omita las credenciales y los datos confidenciales.',
  related:'Ver automatización de infraestructura',study:'Revisar las decisiones de acceso'
 }
}
