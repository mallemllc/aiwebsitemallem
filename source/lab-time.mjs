export const labTime={
  "en": {
    "date": "December 20, 2026",
    "by": "By Mallem LLC",
    "time": "5 min read",
    "topic": "Life sciences",
    "title": "When does the lab clock start?",
    "deck": "One result looks 30 minutes late or 30 minutes early, depending on which timestamp you use. See how a data steward can check an AI suggestion before it changes a lab performance report.",
    "try": "Try the six-sample demo",
    "read": "Read the IDMC steps",
    "figure": "Specimen A",
    "cap": "One report, two answers",
    "timebase": "UTC · same day",
    "events": [
      "Collected",
      "Received at lab",
      "Report released"
    ],
    "late": "From collection",
    "ontime": "From receipt",
    "lateNote": "30 min late",
    "earlyNote": "30 min to spare",
    "target": "Four-hour target",
    "contents": "In this article",
    "heads": [
      "The reporting decision",
      "Review the AI suggestion",
      "Set it up in Informatica",
      "Verify the numbers",
      "Recover from a bad mapping"
    ],
    "lead": "A study operations team wants to know how often a fictional central lab releases a final report within four hours of receiving a specimen. The lab owns the time after receipt. The courier owns the trip before it. If you start the lab clock at collection, a delayed pickup can look like a slow laboratory.",
    "example": "For specimen A, the study site records collection at 08:00 and the lab records receipt at 09:00. The report goes out at 12:30. Counting from collection gives 270 minutes. Counting from receipt gives 210 minutes. The lab met its target. The difference is the hour in transit.",
    "definition": "Use one record per final report, with a unique study sample key. Count a report as on time when 0 ≤ release time − receipt time ≤ 240 minutes. Divide by the number of reports with a verified event definition and valid timestamps. Display every excluded record alongside that rate.",
    "policy": "The four hours are an illustrative operating target for this exercise. A real study team must define its own target, eligible reports and exception policy.",
    "labIntro": "An AI assistant reads a short column name and proposes a plausible label. Check the source note, choose the term you would keep and see whether the report is defensible.",
    "simulation": "Browser simulation",
    "labTitle": "Review the lab feed",
    "reset": "Reset",
    "notice": "Six synthetic reports. The AI suggestion is scripted. This simulation runs in your browser without an AI service, an Informatica connection or patient data.",
    "proposed": "AI suggestion",
    "term": "Specimen collection time",
    "aiDesc": "Time the specimen was taken at the study site.",
    "evidence": "Inspect the source note",
    "note": "The lab records SAMPLE_TS when the receiving desk scans the incoming barcode. The collection device already writes COLL_TS. FINAL_TS is the time the final report is released. All values below are UTC on the same day.",
    "legend": "What does SAMPLE_TS represent?",
    "options": [
      "Specimen collection time",
      "Lab receipt time"
    ],
    "choiceNotes": [
      "Keep the suggestion",
      "Correct the suggestion"
    ],
    "run": "Run quality checks",
    "fix": "Apply verified log and rerun",
    "before": "Original feed",
    "after": "Reconciled feed",
    "rows": "Sample times in UTC",
    "cols": [
      "Sample",
      "Collection",
      "SAMPLE_TS",
      "Release",
      "Result"
    ],
    "missing": "Missing",
    "waiting": "Awaiting review",
    "prompt": "Choose a term to test the report.",
    "hidden": "Unassessed",
    "bad": "Hold the report",
    "badText": "This maps two columns to collection and leaves no verified receipt time. A complete timestamp can still describe the wrong event. Check the receiving desk note, correct the term and run the checks again.",
    "gloss": "Steward’s description",
    "description": "UTC time when the receiving desk scanned the specimen barcode at the lab. Excludes collection and courier pickup.",
    "open": "Review two exceptions",
    "ok": "Report ready for owner review",
    "stats": [
      "Within 4 h",
      "Eligible reports",
      "Excluded reports"
    ],
    "invalid": [
      "Missing receipt",
      "Release before receipt"
    ],
    "pass": "On time",
    "fail": "Late",
    "failRows": "E has no receipt time. F appears to have been released 20 minutes before receipt. The receiving log shows E at 09:40 and F at 09:50. Apply these fictional corrections to a working copy to recalculate the rate.",
    "done": "E took 150 minutes and F took 30. Both are now eligible. C still took 280 minutes, a real delay in this scenario. Reset restores the original feed.",
    "how": "Use Informatica Intelligent Data Management Cloud (IDMC) to document which event a field represents and to keep the checks tied to the data. The steps below use a Snowflake source as an example. Confirm the features, permissions and source support in your tenant.",
    "steps": [
      [
        "Scan a narrow scope in Metadata Command Center (MCC).",
        "Register the approved connection and limit the catalog source to the study reporting schema. Run metadata extraction, check the job for errors and confirm the expected table and columns appear in Cloud Data Governance and Catalog (CDGC). Where permitted, use profiling to inspect missing values. A profile cannot tell you which event triggered a write."
      ],
      [
        "Review the suggestion in CDGC.",
        "Enable glossary association for the source and use manual review for ambiguous terms. Where available, review CLAIRE recommendations in Curation Center and generate a draft description. Compare the suggestion with the source mapping and one traced barcode event. Decline the collection term for SAMPLE_TS. Have the steward associate the approved Lab Receipt Time term and record the definition shown in the demo."
      ],
      [
        "Implement a measurable rule.",
        "For a supported automated completeness check, enable Data Quality and Data Quality Rule Automation for the catalog source in MCC. Link a CDGC rule template to the approved glossary term and reference a Data Quality rule specification that checks for a non-null receipt. Review which columns inherit the rule before running it."
      ],
      [
        "Check event order separately.",
        "Build a row-level comparison in a mapping that sees all three columns. Require collection ≤ receipt ≤ release after time-zone normalization. Flag missing values first. A valid 280-minute interval is a late report, while a negative interval is an exception. Route the two cases to different owners."
      ]
    ],
    "pseudoLabel": "Example decision logic",
    "pseudo": [
      "IF any timestamp is missing → review",
      "IF collection > receipt OR receipt > release → review",
      "IF release − receipt ≤ 240 minutes → on time",
      "ELSE → late"
    ],
    "verify": "Inspect the rule occurrence and its latest run on the asset’s Data Quality tab. Match the source snapshot, run time and row counts with the reporting extract. The completeness check alone should find one missing receipt. The separate sequence check finds one more problem.",
    "recap": "Expected results for this feed",
    "audit": [
      "Feed",
      "On time",
      "Late",
      "Excluded",
      "Rate"
    ],
    "stages": [
      "Original",
      "Corrected"
    ],
    "explain": "Three of four eligible reports met the target at first. After two verified repairs, five of six met it. Both runs have exactly one late report. The higher percentage reflects better evidence, with no change in laboratory speed.",
    "recover": "If the wrong term reached a dashboard, pause its refresh and flag the affected reporting window. Save the source snapshot, original link and rule results. Trace affected reports, correct the association and review any rules that used it. If evidence is absent, keep the affected records out of the metric and assign a follow-up owner.",
    "recover2": "For this example, retain E and F as originally received. Apply the receiving log to a new working copy and record the source, reviewer and correction time. Rerun both checks, reconcile the six sample keys and compare the two counts with the report owner before releasing a revision.",
    "cta": "Which timestamp drives your dashboard?",
    "pitch": "Start with one feed, one disputed definition and one report owner. Mallem LLC can help map the source events, build checks and document how exceptions affect the result.",
    "service": "Explore data management services",
    "refs": "Informatica documentation",
    "sources": [
      "Snowflake catalog capabilities",
      "Reviewing recommendations in Curation Center",
      "Automating data quality rules",
      "Checking rule results on an asset"
    ],
    "judgment": "Give the AI assistant only approved metadata, such as the field names and source definitions. Ask it to propose a glossary term, a plain-language description and one check for each field. Require it to identify missing evidence. If all it knows is SAMPLE_TS, it should ask which event writes that value. The receiving log answers that question.",
    "category": "Data governance",
    "slug": "when-does-the-lab-clock-start",
    "handoff": "Which data definition needs a second look?",
    "hint": "Tell us about the report and the decision it supports. Please omit patient data and confidential details."
  },
  "es": {
    "date": "20 de diciembre de 2026",
    "by": "Por Mallem LLC",
    "time": "5 min de lectura",
    "topic": "Ciencias de la vida",
    "title": "¿Cuándo empieza a contar el tiempo del laboratorio?",
    "deck": "El mismo informe parece llegar 30 minutos tarde o con 30 minutos de margen según la hora de inicio. Vea cómo comprobar una sugerencia de IA antes de que cambie el indicador del laboratorio.",
    "try": "Probar con seis muestras",
    "read": "Ver los pasos en IDMC",
    "figure": "Muestra A",
    "cap": "Un informe, dos respuestas",
    "timebase": "UTC · mismo día",
    "events": [
      "Toma de muestra",
      "Recepción en el laboratorio",
      "Emisión del informe"
    ],
    "late": "Desde la toma",
    "ontime": "Desde la recepción",
    "lateNote": "30 min de retraso",
    "earlyNote": "30 min de margen",
    "target": "Objetivo de cuatro horas",
    "contents": "En este artículo",
    "heads": [
      "La decisión que hay que tomar",
      "Revisar la sugerencia de IA",
      "Configurar Informatica",
      "Comprobar las cifras",
      "Corregir una asociación errónea"
    ],
    "lead": "El equipo de operaciones de un estudio quiere saber con qué frecuencia un laboratorio central ficticio emite el informe final en las cuatro horas posteriores a la recepción de una muestra. El laboratorio responde por el tiempo desde la recepción. El servicio de transporte responde por el traslado. Si se empieza a contar desde la toma, un retraso en la recogida puede atribuirse al laboratorio.",
    "example": "La muestra A se recoge a las 08:00 y llega al laboratorio a las 09:00. El informe se emite a las 12:30. Desde la toma transcurren 270 minutos. Desde la recepción, 210. El laboratorio cumplió el objetivo. La diferencia corresponde a la hora de traslado.",
    "definition": "Use un registro por informe final con una clave de muestra única en el estudio. Un informe cumple el plazo si 0 ≤ hora de emisión − hora de recepción ≤ 240 minutos. Divida los informes en plazo por los que tengan una definición verificada del evento y horas válidas. Muestre también todos los registros excluidos.",
    "policy": "Las cuatro horas son un objetivo operativo ficticio para el ejercicio. Cada equipo debe definir su propio plazo, los informes admisibles y el tratamiento de excepciones.",
    "labIntro": "Un asistente de IA propone un término a partir de una abreviatura. Consulte la nota del sistema de origen, elija el término que conservaría y compruebe si se puede justificar el indicador.",
    "simulation": "Simulación en el navegador",
    "labTitle": "Revisar los datos del laboratorio",
    "reset": "Reiniciar",
    "notice": "Seis informes ficticios. La sugerencia de IA está predefinida. La simulación se ejecuta en su navegador sin servicios de IA, conexión a Informatica ni datos de pacientes.",
    "proposed": "Sugerencia de IA",
    "term": "Hora de toma de la muestra",
    "aiDesc": "Momento en que se tomó la muestra en el centro del estudio.",
    "evidence": "Consultar la nota del sistema de origen",
    "note": "El laboratorio registra SAMPLE_TS cuando recepción escanea el código de barras de la muestra. El dispositivo de toma ya registra COLL_TS. FINAL_TS indica cuándo se emitió el informe final. Todas las horas corresponden al mismo día en UTC.",
    "legend": "¿Qué representa SAMPLE_TS?",
    "options": [
      "Hora de toma de la muestra",
      "Hora de recepción en el laboratorio"
    ],
    "choiceNotes": [
      "Mantener la sugerencia",
      "Corregir la sugerencia"
    ],
    "run": "Ejecutar controles",
    "fix": "Aplicar el registro verificado y recalcular",
    "before": "Datos originales",
    "after": "Datos conciliados",
    "rows": "Horas de las muestras en UTC",
    "cols": [
      "Muestra",
      "Toma",
      "SAMPLE_TS",
      "Emisión",
      "Resultado"
    ],
    "missing": "Falta",
    "waiting": "Pendiente de revisión",
    "prompt": "Elija un término para comprobar el informe.",
    "hidden": "Sin evaluar",
    "bad": "Retener el informe",
    "badText": "Dos columnas describen la toma y ninguna identifica la recepción verificada. Una hora puede estar completa y describir el evento equivocado. Consulte la nota de recepción, corrija el término y repita los controles.",
    "gloss": "Descripción validada",
    "description": "Hora UTC en la que el personal de recepción escaneó el código de barras de la muestra en el laboratorio. Excluye la toma y la recogida para el transporte.",
    "open": "Revisar dos excepciones",
    "ok": "Informe listo para revisión del responsable",
    "stats": [
      "En 4 h o menos",
      "Informes válidos",
      "Excluidos"
    ],
    "invalid": [
      "Falta la recepción",
      "Emisión antes de la recepción"
    ],
    "pass": "En plazo",
    "fail": "Fuera de plazo",
    "failRows": "Falta la hora de recepción de E. F parece haberse emitido 20 minutos antes de la recepción. El registro de entrada indica las 09:40 para E y las 09:50 para F. Aplique estas correcciones ficticias a una copia de trabajo para recalcular el indicador.",
    "done": "E tardó 150 minutos y F tardó 30. Ambas muestras se pueden incluir. C sigue tardando 280 minutos, un retraso real en este ejemplo. Reinicie para restaurar los datos originales.",
    "how": "Utilice Informatica Intelligent Data Management Cloud (IDMC) para documentar qué evento representa cada campo y vincular los controles a los datos. El ejemplo utiliza Snowflake. Compruebe las funciones, los permisos y la compatibilidad de su entorno.",
    "steps": [
      [
        "Limite el análisis en Metadata Command Center (MCC).",
        "Registre la conexión autorizada y limite el origen del catálogo al esquema de informes del estudio. Extraiga los metadatos, revise los errores de ejecución y compruebe que la tabla y las columnas esperadas aparezcan en Cloud Data Governance and Catalog (CDGC). Si tiene autorización, examine los valores ausentes mediante el perfilado. El perfil por sí solo no explica qué evento generó el dato."
      ],
      [
        "Revise la sugerencia en CDGC.",
        "Active la asociación de términos del glosario y revise manualmente los términos ambiguos. Si está disponible, use Curation Center para revisar las sugerencias de CLAIRE y generar un borrador de la descripción. Compárelas con la documentación de origen y un escaneo de código de barras. Rechace el término de toma para SAMPLE_TS. El responsable de datos debe asociar el término aprobado Hora de recepción en el laboratorio y registrar la definición de la demo."
      ],
      [
        "Implemente una regla medible.",
        "Para automatizar un control de completitud compatible, active Data Quality y Data Quality Rule Automation en MCC para el origen. Vincule una plantilla de regla de CDGC al término aprobado y haga referencia a una especificación de Data Quality que compruebe que la recepción no sea nula. Antes de ejecutar la regla, revise a qué columnas se aplicará."
      ],
      [
        "Compruebe la secuencia de eventos por separado.",
        "Compare las tres columnas de cada fila en un flujo de transformación. Una vez normalizadas las zonas horarias, exija que toma ≤ recepción ≤ emisión. Detecte primero los datos ausentes. Un intervalo válido de 280 minutos implica un retraso. Un intervalo negativo exige revisar los datos. Asigne cada caso al responsable correspondiente."
      ]
    ],
    "pseudoLabel": "Ejemplo de lógica de decisión",
    "pseudo": [
      "SI falta alguna hora → revisar",
      "SI toma > recepción O recepción > emisión → revisar",
      "SI emisión − recepción ≤ 240 minutos → en plazo",
      "EN OTRO CASO → fuera de plazo"
    ],
    "verify": "Consulte la instancia de la regla y su última ejecución en la pestaña Data Quality del activo. Compare la versión de origen, la hora de ejecución y los recuentos con los datos del informe. El control de completitud detecta una recepción ausente. El control de secuencia detecta otro problema.",
    "recap": "Resultados esperados con estos datos",
    "audit": [
      "Datos",
      "En plazo",
      "Fuera de plazo",
      "Excluidos",
      "Tasa"
    ],
    "stages": [
      "Originales",
      "Corregidos"
    ],
    "explain": "Al principio, tres de cuatro informes válidos cumplieron el plazo. Tras dos correcciones verificadas, lo cumplieron cinco de seis. En ambos casos hubo un solo retraso. La mejora del porcentaje refleja mejores datos. La velocidad del laboratorio sigue igual.",
    "recover": "Si el término erróneo llegó al panel, suspenda la actualización e indique el período afectado. Conserve los datos originales, la asociación anterior y los resultados de las reglas. Identifique los informes afectados, corrija la asociación y revise las reglas que la usaban. Si faltan pruebas, mantenga los registros afectados fuera del cálculo y asigne el seguimiento.",
    "recover2": "Conserve E y F tal como llegaron. Aplique el registro de recepción a una copia nueva y documente la fuente, el revisor y la hora de corrección. Repita ambos controles, concilie las seis claves y compare los recuentos con el responsable antes de emitir una revisión.",
    "cta": "¿Qué hora determina su indicador?",
    "pitch": "Empiece con un origen, una definición en duda y un responsable del informe. Mallem LLC puede ayudarle a identificar los eventos, crear controles y documentar el efecto de las excepciones.",
    "service": "Ver servicios de gestión de datos",
    "refs": "Documentación de Informatica",
    "sources": [
      "Funciones del catálogo de Snowflake",
      "Revisión de sugerencias en Curation Center",
      "Automatización de reglas de calidad",
      "Consulta de resultados por activo"
    ],
    "judgment": "Facilite al asistente de IA solo metadatos autorizados, como los nombres y las definiciones de los campos. Pídale un término del glosario, una descripción sencilla y un control por campo. Exija que señale qué información falta. Si solo conoce SAMPLE_TS, debe preguntar qué evento genera el valor. El registro de recepción permite responder.",
    "category": "Gobierno de datos",
    "slug": "cuando-empieza-el-tiempo-del-laboratorio",
    "handoff": "¿Qué definición de datos necesita revisar?",
    "hint": "Cuéntenos qué informe usa y qué decisión le ayuda a tomar. Omita datos de pacientes y detalles confidenciales."
  }
}

export const labSources=[
  "https://docs.informatica.com/data-governance-and-quality-cloud/metadata-command-center/current-version/snowflake-sources/introduction-to-snowflake-catalog-sources.html",
  "https://docs.informatica.com/data-governance-and-quality-cloud/data-governance-and-catalog/current-version/asset-management/curation-center/reviewing-recommendations-and-curating-assets.html",
  "https://docs.informatica.com/data-governance-and-quality-cloud/data-governance-and-catalog/current-version/data-quality-for-assets/run-data-quality-rules-on-assets/data-quality-rule-automation-process.html",
  "https://docs.informatica.com/data-governance-and-quality-cloud/data-governance-and-catalog/current-version/data-quality-for-assets/view-data-quality-scores-and-notifications/data-quality-tab-of-an-asset.html"
]
