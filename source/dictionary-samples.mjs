// Bilingual field order: key, type, terms (EN/ES), definitions (EN/ES), suggested checks (EN/ES).
export const samples=[
  {
    id: "drug-safety",
    name: ["Life sciences", "Ciencias de la vida"],
    title: ["Drug Safety", "Seguridad de los medicamentos"],
    summary: ["One row per reported adverse event. A safety case can include several events, each with its own seriousness assessment.", "Una fila por acontecimiento adverso notificado. Un caso de farmacovigilancia puede incluir varios acontecimientos, cada uno con su propia evaluación de gravedad."],
    issue: ["The fictional source for EV-102 records inpatient hospitalization. The imported row lost that criterion. Restore it only for this event.", "La fuente ficticia de EV-102 registra un ingreso hospitalario. La importación omitió ese criterio. Restáurelo solo para este acontecimiento."],
    fix: "HOSPITALIZATION",
    index: 7,
    fields: [
      ["event_id", "text", "Event ID", "ID del acontecimiento", "Internal reference for one reported adverse event.", "Referencia interna de un acontecimiento adverso notificado.", "Require a unique event ID in this extract.", "Exija un ID de acontecimiento único en este archivo."],
      ["case_id", "text", "Safety case ID", "ID del caso de farmacovigilancia", "Reference linking events in the same safety report.", "Referencia que agrupa los acontecimientos de la misma notificación.", "Match an existing case. Allow repeated IDs across events.", "Verifique que exista el caso. Admita varias filas con el mismo ID de caso."],
      ["suspect_product_code", "text", "Suspect product", "Medicamento sospechoso", "Fictional code for the product named in the report. A report alone does not establish causation.", "Código ficticio del medicamento señalado en la notificación. La notificación por sí sola no demuestra causalidad.", "Match the product to the source report and product register.", "Compruebe el medicamento en la notificación original y el catálogo de productos."],
      ["reported_event", "text", "Reported event", "Acontecimiento notificado", "Short description of the event as reported by the source.", "Descripción breve del acontecimiento según la fuente.", "Compare with the source wording. Exclude personal identifiers from this example.", "Compare el texto con la fuente. Excluya identificadores personales de este ejemplo."],
      ["first_received_on", "date", "First receipt date", "Fecha de recepción inicial", "Date the sender first received the case from the source.", "Fecha en que el remitente recibió por primera vez el caso de la fuente.", "Keep the same initial date across events and follow-ups for this case.", "Mantenga la fecha inicial para todos los acontecimientos y seguimientos del caso."],
      ["latest_info_on", "date", "Latest information date", "Fecha de la información más reciente", "Date the sender last received case information from the source.", "Última fecha en que el remitente recibió información de la fuente sobre el caso.", "Check that this date is on or after first receipt. An internal edit alone leaves it unchanged.", "Compruebe que sea igual o posterior a la fecha inicial. Una edición interna por sí sola no la cambia."],
      ["serious_flag", "text", "Event seriousness", "Gravedad del acontecimiento", "Assessment recorded for this event. Symptom intensity is a separate concept.", "Evaluación registrada para este acontecimiento. La intensidad del síntoma es un concepto distinto.", "Use YES or NO for these assessed events. Never turn a missing assessment into NO.", "Use YES o NO para estos acontecimientos evaluados. No convierta una evaluación ausente en NO."],
      ["seriousness_criteria", "text", "Seriousness criteria", "Criterios de gravedad", "Reasons recorded for classifying this event as serious. Separate multiple example codes with a semicolon.", "Motivos registrados para clasificar este acontecimiento como grave. Separe varios códigos de ejemplo con un punto y coma.", "For YES, require at least one recognized criterion. For NO, leave the field blank.", "Para YES, exija al menos un criterio reconocido. Para NO, deje el campo vacío."]
    ],
    raw: [
      ["EV-101", "PV-01", "DEMO-A", "Nausea", "2026-03-02", "2026-03-06", "NO", ""],
      ["EV-102", "PV-01", "DEMO-A", "Dizziness", "2026-03-02", "2026-03-06", "YES", ""],
      ["EV-103", "PV-02", "DEMO-B", "Rash", "2026-03-08", "2026-03-08", "YES", "OTHER_IMPORTANT"]
    ]
  },
  {
    id: "life",
    name: ["Life sciences", "Ciencias de la vida"],
    title: ["Lab sample tracking", "Seguimiento de muestras de laboratorio"],
    summary: ["One row per sample sent to a lab. Check the handoff before measuring transit time.", "Una fila por muestra enviada al laboratorio. Verifique la entrega antes de calcular el tiempo de traslado."],
    issue: ["Receipt precedes collection. Check both timestamps against the handoff log.", "La recepción precede a la recolección. Verifique las dos horas en el registro de entrega."],
    fix: "2026-04-14T12:30Z",
    index: 5,
    fields: [
      ["sample_id", "text", "Sample ID", "ID de muestra", "Code assigned to one physical sample.", "Código asignado a una muestra física.", "Require a unique value in this sample register.", "Exija un valor único en este registro de muestras."],
      ["study_id", "text", "Study ID", "ID de estudio", "Study responsible for the sample.", "Estudio al que pertenece la muestra.", "Match an active study in the study register.", "Debe corresponder a un estudio activo del registro."],
      ["site_id", "text", "Collection site", "Centro de recolección", "Site that handed over the sample.", "Centro que entregó la muestra.", "Confirm the site participates in this study.", "Confirme que el centro participe en este estudio."],
      ["sample_type", "text", "Sample type", "Tipo de muestra", "Material recorded at collection.", "Material registrado al recoger la muestra.", "Use SERUM or PLASMA in this example.", "Use SERUM o PLASMA en este ejemplo."],
      ["collected_at", "datetime", "Collection time", "Hora de recolección", "UTC time when the site collected the sample.", "Hora UTC en que el centro recogió la muestra.", "Require a valid timestamp with a UTC marker.", "Exija una fecha y hora válidas con indicador UTC."],
      ["received_at", "datetime", "Lab receipt time", "Hora de recepción", "UTC time when the lab took custody of the sample.", "Hora UTC en que el laboratorio recibió la muestra.", "For RECEIVED, require a time at or after collection.", "Para RECEIVED, exija una hora igual o posterior a la recolección."],
      ["lab_id", "text", "Receiving lab", "Laboratorio receptor", "Lab designated to receive the sample.", "Laboratorio asignado para recibir la muestra.", "Match the study’s list of receiving labs.", "Compruebe que figure en la lista de laboratorios del estudio."],
      ["status", "text", "Custody status", "Estado de custodia", "Latest handoff recorded for this sample.", "Última entrega registrada para la muestra.", "Use IN_TRANSIT or RECEIVED. Leave receipt time empty in transit.", "Use IN_TRANSIT o RECEIVED. Deje la hora de recepción vacía durante el traslado."]
    ],
    raw: [
      ["S-101", "ST-1", "C-01", "SERUM", "2026-04-14T08:00Z", "2026-04-14T09:30Z", "LAB-A", "RECEIVED"],
      ["S-102", "ST-1", "C-02", "PLASMA", "2026-04-14T10:00Z", "2026-04-14T09:45Z", "LAB-A", "RECEIVED"],
      ["S-103", "ST-1", "C-01", "SERUM", "2026-04-14T11:10Z", "", "LAB-B", "IN_TRANSIT"]
    ]
  },
  {
    id: "health",
    name: ["Healthcare", "Salud"],
    title: ["Appointment scheduling", "Programación de citas"],
    summary: ["One row per appointment. Separate unused slots from cancellations when reviewing capacity.", "Una fila por cita. Distinga los turnos disponibles de las cancelaciones al revisar la capacidad."],
    issue: ["A cancelled slot has no reason. Verify the reason in the scheduling history.", "Falta el motivo de una cancelación. Confírmelo en el historial de citas."],
    fix: "RESCHEDULED",
    index: 7,
    fields: [
      ["appointment_id", "text", "Appointment ID", "ID de cita", "Reference for a single reservation.", "Referencia de una reserva.", "Require a unique value for each reservation.", "Exija un valor único por reserva."],
      ["location_id", "text", "Clinic location", "Centro de atención", "Clinic managing the appointment.", "Centro que gestiona la cita.", "Match an active location in the directory.", "Compruebe que el centro esté activo en el directorio."],
      ["service_code", "text", "Service code", "Código de servicio", "Type of appointment requested.", "Tipo de cita solicitada.", "Check the service is offered at this location.", "Confirme que el centro ofrezca el servicio."],
      ["booked_at", "datetime", "Booking time", "Hora de reserva", "UTC time when scheduling confirmed the slot.", "Hora UTC de confirmación de la reserva.", "Must be at or before the scheduled start.", "Debe ser igual o anterior al inicio previsto."],
      ["scheduled_at", "datetime", "Scheduled start", "Inicio previsto", "UTC start of the reserved slot.", "Inicio del turno reservado en UTC.", "Require a timestamp for each booked slot.", "Exija una fecha y hora por turno reservado."],
      ["duration_min", "integer", "Reserved minutes", "Minutos reservados", "Length of the appointment slot in minutes.", "Duración del turno en minutos.", "Require a positive whole number of minutes.", "Exija un número entero positivo de minutos."],
      ["status", "text", "Appointment status", "Estado de la cita", "Latest scheduling outcome.", "Resultado más reciente de la reserva.", "Use BOOKED, COMPLETED or CANCELLED.", "Use BOOKED, COMPLETED o CANCELLED."],
      ["cancel_reason", "text", "Cancellation reason", "Motivo de cancelación", "Reason code explaining why a slot was cancelled.", "Código que explica la cancelación de la cita.", "For CANCELLED, require RESCHEDULED or UNAVAILABLE. Otherwise leave blank.", "Para CANCELLED, exija RESCHEDULED o UNAVAILABLE. En otros casos déjelo vacío."]
    ],
    raw: [
      ["A-101", "CL-1", "VISIT", "2026-05-01T08:30Z", "2026-05-06T12:00Z", "30", "COMPLETED", ""],
      ["A-102", "CL-1", "VISIT", "2026-05-02T09:00Z", "2026-05-06T12:30Z", "30", "CANCELLED", ""],
      ["A-103", "CL-2", "CALL", "2026-05-03T09:00Z", "2026-05-07T14:00Z", "15", "BOOKED", ""]
    ]
  },
  {
    id: "finance",
    name: ["Financial services", "Servicios financieros"],
    title: ["Payment reconciliation", "Conciliación de pagos"],
    summary: ["One row per payment. Check settlement details before matching incoming payments to invoices.", "Una fila por pago. Revise la liquidación antes de conciliar los pagos con las facturas."],
    issue: ["A settled payment has no settlement date. Confirm the date in the settlement record.", "Falta la fecha de liquidación de un pago liquidado. Confírmela en el registro correspondiente."],
    fix: "2026-05-05",
    index: 7,
    fields: [
      ["transaction_id", "text", "Payment ID", "ID de pago", "Reference for a single payment transaction.", "Referencia de una operación de pago.", "Require a unique ID in this payment file.", "Exija un ID único en el archivo de pagos."],
      ["invoice_id", "text", "Invoice reference", "Referencia de factura", "Invoice to which this payment applies.", "Factura a la que se aplica el pago.", "Match an existing invoice. Allow partial payments to share an invoice.", "Verifique que la factura exista. Admita varios pagos parciales por factura."],
      ["account_id", "text", "Ledger account", "Cuenta contable", "Internal code for the receiving account.", "Código interno de la cuenta receptora.", "Verify the account accepts the recorded currency.", "Compruebe que la cuenta admita la moneda indicada."],
      ["amount", "decimal", "Payment amount", "Importe del pago", "Amount received before fees, in the listed currency.", "Importe recibido antes de comisiones en la moneda indicada.", "In this receipts file, require a positive amount with up to two decimal places.", "En este archivo de cobros, exija un importe positivo con hasta dos decimales."],
      ["currency", "text", "Payment currency", "Moneda de pago", "Currency used for the payment amount.", "Moneda en que se expresa el pago.", "Use USD or EUR for this example.", "Use USD o EUR en este ejemplo."],
      ["initiated_on", "date", "Initiation date", "Fecha de inicio", "Date the payment was initiated.", "Fecha de inicio de la operación.", "Require a valid calendar date.", "Exija una fecha válida."],
      ["status", "text", "Settlement status", "Estado de liquidación", "Latest settlement stage for the payment.", "Etapa actual de liquidación del pago.", "Use PENDING or SETTLED.", "Use PENDING o SETTLED."],
      ["settled_on", "date", "Settlement date", "Fecha de liquidación", "Date the payment was recorded as settled.", "Fecha en que se registró la liquidación.", "For SETTLED, require a date on or after initiation. Leave blank for PENDING.", "Para SETTLED, exija una fecha igual o posterior al inicio. Para PENDING, déjela vacía."]
    ],
    raw: [
      ["TX-101", "INV-1", "AC-1", "120.00", "USD", "2026-05-01", "SETTLED", "2026-05-02"],
      ["TX-102", "INV-1", "AC-1", "80.00", "USD", "2026-05-03", "SETTLED", ""],
      ["TX-103", "INV-2", "AC-2", "54.25", "EUR", "2026-05-04", "PENDING", ""]
    ]
  },
  {
    id: "retail",
    name: ["Retail", "Comercio minorista"],
    title: ["Product listings", "Fichas de productos"],
    summary: ["One row per sellable product variant. Check listings before publishing them to the storefront.", "Una fila por variante de producto. Revise las fichas antes de publicarlas en la tienda."],
    issue: ["A live listing has no price. Check the current price list for this SKU.", "Una ficha publicada no tiene precio. Consulte la lista vigente para este SKU."],
    fix: "24.95",
    index: 4,
    fields: [
      ["sku", "text", "Stock keeping unit", "Código de inventario", "Code distinguishing a sellable variant.", "Código que distingue una variante a la venta.", "Require a unique SKU for each variant.", "Exija un SKU único para cada variante."],
      ["product_id", "text", "Parent product", "Producto principal", "Catalog item grouping related variants.", "Artículo del catálogo que agrupa variantes.", "Match the parent catalog. Variants can share this ID.", "Valide el producto principal. Las variantes pueden compartir este ID."],
      ["product_name", "text", "Display name", "Nombre visible", "Title shown to shoppers.", "Nombre que ven los compradores.", "Require a nonblank title for live listings.", "Exija un título para las fichas publicadas."],
      ["category", "text", "Store category", "Categoría comercial", "Section of the storefront where the item appears.", "Sección de la tienda donde aparece el artículo.", "Match an active category in the store catalog.", "Compruebe que la categoría esté activa en el catálogo."],
      ["unit_price", "decimal", "Selling price", "Precio de venta", "Listed price for one unit before tax.", "Precio publicado por unidad antes de impuestos.", "For LIVE listings, require a price greater than zero.", "Para fichas LIVE, exija un precio mayor que cero."],
      ["currency", "text", "Listing currency", "Moneda del precio", "Currency in which the store displays the price.", "Moneda en que se muestra el precio.", "Use the currency of the selected storefront.", "Use la moneda de la tienda seleccionada."],
      ["available_qty", "integer", "Available units", "Unidades disponibles", "Units currently available to sell after reservations.", "Unidades disponibles para la venta tras las reservas.", "Require a whole number of zero or more.", "Exija un entero mayor o igual a cero."],
      ["status", "text", "Listing status", "Estado de publicación", "Whether the listing is visible to shoppers.", "Indica si el artículo es visible en la tienda.", "Use DRAFT or LIVE.", "Use DRAFT o LIVE."]
    ],
    raw: [
      ["SKU-01", "P-1", "Canvas bag S", "BAGS", "19.95", "USD", "18", "LIVE"],
      ["SKU-02", "P-1", "Canvas bag M", "BAGS", "", "USD", "12", "LIVE"],
      ["SKU-03", "P-2", "Desk tray", "OFFICE", "", "USD", "0", "DRAFT"]
    ]
  },
  {
    id: "factory",
    name: ["Manufacturing", "Manufactura"],
    title: ["Batch yield", "Rendimiento por lote"],
    summary: ["One row per finished batch. Reconcile accepted and rejected units before reporting yield.", "Una fila por lote terminado. Concilie las unidades aceptadas y rechazadas antes de calcular el rendimiento."],
    issue: ["The accepted and rejected counts do not add up to the inspected total. Verify the inspection log.", "La suma de unidades aceptadas y rechazadas no coincide con el total inspeccionado. Revise el registro de inspección."],
    fix: "4",
    index: 7,
    fields: [
      ["batch_id", "text", "Batch ID", "ID de lote", "Production lot covered by this inspection summary.", "Lote de producción incluido en el resumen de inspección.", "Require one row per completed batch.", "Exija una sola fila por lote terminado."],
      ["product_id", "text", "Product code", "Código de producto", "Product made in the batch.", "Producto fabricado en el lote.", "Match the product on the work order.", "Verifique el producto de la orden de fabricación."],
      ["line_id", "text", "Assembly line", "Línea de montaje", "Production line that made the batch.", "Línea que fabricó el lote.", "Match the line assigned to the work order.", "Compruebe la línea asignada a la orden."],
      ["work_order_id", "text", "Work order", "Orden de fabricación", "Order authorizing production of the batch.", "Orden que autoriza la fabricación del lote.", "Check that the work order exists.", "Verifique que exista la orden."],
      ["inspection_date", "date", "Inspection date", "Fecha de inspección", "Day the final inspection finished.", "Día en que terminó la inspección final.", "Require a date on or after production.", "Exija una fecha igual o posterior a la producción."],
      ["inspected_qty", "integer", "Inspected units", "Unidades inspeccionadas", "Total units with a final inspection outcome.", "Total de unidades con un resultado final.", "Require a positive whole number of units.", "Exija un número entero positivo de unidades."],
      ["accepted_qty", "integer", "Accepted units", "Unidades aceptadas", "Inspected units accepted at final review.", "Unidades aceptadas en la revisión final.", "Require an integer between zero and the inspected total.", "Exija un entero entre cero y el total inspeccionado."],
      ["rejected_qty", "integer", "Rejected units", "Unidades rechazadas", "Inspected units rejected at final review.", "Unidades rechazadas en la revisión final.", "Require a nonnegative integer. Accepted plus rejected must equal inspected.", "Exija un entero no negativo. La suma de aceptadas y rechazadas debe igualar el total inspeccionado."]
    ],
    raw: [
      ["B-101", "P-7", "LN-1", "WO-1", "2026-04-05", "120", "117", "3"],
      ["B-102", "P-7", "LN-1", "WO-1", "2026-04-06", "100", "96", "6"],
      ["B-103", "P-9", "LN-2", "WO-2", "2026-04-07", "80", "80", "0"]
    ]
  },
  {
    id: "freight",
    name: ["Logistics", "Logística"],
    title: ["Shipment delivery", "Entrega de envíos"],
    summary: ["One row per shipment. Verify the timeline before reporting on-time delivery.", "Una fila por envío. Verifique la cronología antes de medir la puntualidad."],
    issue: ["Delivery precedes pickup. Compare the delivery scan with the pickup event.", "La entrega precede a la recogida. Compare el registro de entrega con la recogida."],
    fix: "2026-06-08T15:30Z",
    index: 6,
    fields: [
      ["shipment_id", "text", "Shipment ID", "ID de envío", "Reference assigned to one shipment.", "Referencia asignada a un envío.", "Require a unique reference in this shipment file.", "Exija una referencia única por envío en el archivo."],
      ["carrier_id", "text", "Carrier", "Transportista", "Carrier responsible for delivery.", "Transportista responsable de la entrega.", "Match a carrier on the approved roster.", "Valide el transportista contra la lista autorizada."],
      ["origin_code", "text", "Origin depot", "Depósito de origen", "Facility where the carrier collected the goods.", "Centro donde el transportista recogió la carga.", "Match a facility in the depot directory.", "Verifique el centro en el directorio de depósitos."],
      ["destination_code", "text", "Destination depot", "Depósito de destino", "Facility designated to receive the goods.", "Centro designado para recibir la carga.", "For these transfers, require a different depot from the origin.", "Para estos traslados, exija un depósito distinto al de origen."],
      ["picked_up_at", "datetime", "Pickup time", "Hora de recogida", "UTC time the carrier took custody.", "Hora UTC en que el transportista recibió la carga.", "Require a timestamp for every dispatched shipment.", "Exija la fecha y hora de cada envío despachado."],
      ["promised_at", "datetime", "Delivery commitment", "Entrega prevista", "Agreed deadline in UTC for delivery.", "Plazo de entrega acordado en UTC.", "Require a time at or after pickup.", "Exija una hora igual o posterior a la recogida."],
      ["delivered_at", "datetime", "Delivery time", "Hora de entrega", "UTC time the destination confirmed receipt.", "Hora UTC de confirmación de recepción en destino.", "For DELIVERED, require a time at or after pickup.", "Para DELIVERED, exija una hora igual o posterior a la recogida."],
      ["status", "text", "Shipment status", "Estado del envío", "Latest confirmed shipment event.", "Último evento confirmado del envío.", "Use IN_TRANSIT or DELIVERED. Leave delivery time blank in transit.", "Use IN_TRANSIT o DELIVERED. Deje la entrega vacía durante el traslado."]
    ],
    raw: [
      ["SH-101", "CR-1", "D-1", "D-2", "2026-06-08T07:00Z", "2026-06-08T14:00Z", "2026-06-08T13:20Z", "DELIVERED"],
      ["SH-102", "CR-1", "D-1", "D-3", "2026-06-08T09:00Z", "2026-06-08T16:00Z", "2026-06-08T08:30Z", "DELIVERED"],
      ["SH-103", "CR-2", "D-2", "D-3", "2026-06-08T10:00Z", "2026-06-09T12:00Z", "", "IN_TRANSIT"]
    ]
  },
  {
    id: "federal",
    name: ["Federal", "Federal"],
    title: ["Linux patch verification", "Verificación de parches de Linux"],
    summary: ["One row per server and patch in a maintenance window. Check whether a completed installation has verification evidence.", "Una fila por servidor y parche en una ventana de mantenimiento. Compruebe si existe evidencia de verificación tras la instalación."],
    issue: ["A patch is marked verified without an evidence reference. Check the follow-up scan before closing the change.", "Un parche figura como verificado sin referencia de evidencia. Revise el análisis posterior antes de cerrar el cambio."],
    fix: "EV-202",
    index: 7,
    fields: [
      ["record_id", "text", "Record ID", "ID de registro", "Reference to a single maintenance result.", "Referencia de un resultado de mantenimiento.", "Require one unique value per result.", "Exija un valor único por resultado."],
      ["asset_id", "text", "Server asset ID", "ID de servidor", "Inventory reference for the Linux server.", "Referencia del servidor Linux en el inventario.", "Match a server in the maintenance scope.", "Valide el servidor en el alcance del mantenimiento."],
      ["patch_id", "text", "Patch ID", "ID de parche", "Update selected for this server.", "Actualización elegida para el servidor.", "Match the approved update list for this run.", "Verifique la lista de actualizaciones autorizadas para esta ejecución."],
      ["change_id", "text", "Change request", "Solicitud de cambio", "Reference to the maintenance authorization.", "Referencia de autorización del mantenimiento.", "Confirm the change covers this server and update.", "Confirme que el cambio cubra el servidor y la actualización."],
      ["window_id", "text", "Maintenance window", "Ventana de mantenimiento", "Scheduled period for this deployment.", "Período programado para la instalación.", "Match a window linked to the change request.", "Verifique que la ventana corresponda al cambio."],
      ["installed_at", "datetime", "Installation time", "Hora de instalación", "UTC time the update completed on the server.", "Hora UTC en que terminó la instalación.", "Check the time falls within the approved window.", "Compruebe que la hora esté dentro de la ventana autorizada."],
      ["status", "text", "Verification status", "Estado de verificación", "Outcome of the post-installation check.", "Resultado de la revisión posterior a la instalación.", "Use PENDING or VERIFIED. An installation alone leaves the check pending.", "Use PENDING o VERIFIED. La instalación por sí sola deja la revisión pendiente."],
      ["evidence_id", "text", "Verification evidence", "Evidencia de verificación", "Reference to a follow-up result for this asset and patch.", "Referencia del resultado posterior para este servidor y parche.", "For VERIFIED, require an evidence ID and confirm the result separately.", "Para VERIFIED, exija una referencia y confirme el resultado por separado."]
    ],
    raw: [
      ["R-101", "AS-01", "PX-01", "CH-01", "WIN-A", "2026-05-02T01:15Z", "VERIFIED", "EV-201"],
      ["R-102", "AS-02", "PX-01", "CH-01", "WIN-A", "2026-05-02T01:18Z", "VERIFIED", ""],
      ["R-103", "AS-03", "PX-02", "CH-01", "WIN-A", "2026-05-02T01:22Z", "PENDING", ""]
    ]
  }
]
