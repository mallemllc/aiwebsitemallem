/* Read the initial, server-rendered sample. No user files or network calls. */
function mountCaseCounter(root) {
  if (!root) return
  const es = root.closest('[lang]')?.lang === 'es'
  const pick = (en, sp) => es ? sp : en
  const body = root.querySelector('tbody')
  const base = Array.from(body.rows, r => Array.from(r.cells, c => c.textContent))
  const result = root.querySelector('[role="status"]')
  const pass = result.textContent
  const buttons = root.querySelectorAll('[data-scenario]')
  const reset = root.querySelector('[data-reset]')
  const fields = root.querySelectorAll('dd')
  function show(choice) {
    const rows = base.map(pair => pair.slice())
    if (choice === 1) rows.push(base[1].slice())
    if (choice === 2) rows[2][1] = ''
    const ids = n => rows.map(row => row[n]).filter(Boolean)
    const events = new Set(ids(0)), cases = new Set(ids(1))
    const repeats = ids(0).length - events.size
    const missing = rows.length - ids(1).length
    const totals = [rows.length, events.size, cases.size]
    buttons.forEach((button,i) => button.setAttribute('aria-pressed', String(i === choice)))
    body.replaceChildren()
    const seen = new Set()
    for (const [event, report] of rows) {
      const row = body.insertRow()
      row.insertCell().textContent = event
      row.insertCell().textContent = report || pick('Missing','Falta')
      if (seen.has(event) || !report) row.classList.add('cc-flag')
      seen.add(event)
    }
    fields.forEach((field,i) => { field.textContent = totals[i] })
    root.classList.toggle('cc-check', Boolean(repeats || missing))
    const note = repeats ? pick(
      'Hold the refresh. EV-102 appears twice. Compare the import log with the source before removing a row.',
      'Pause la actualización. EV-102 aparece dos veces. Compare el historial de carga con el origen antes de eliminar una fila.'
    ) : missing ? pick(
      'Hold the refresh. EV-103 has no case ID. One case is known, but the total is uncertain. Verify the link at the source.',
      'Pause la actualización. Falta el ID de caso en EV-103. Se conoce un caso, pero el total es incierto. Verifique el vínculo en el origen.'
    ) : pass
    const spoken = document.createElement('span')
    spoken.className = 'cc-announce'
    spoken.textContent = pick(
      rows.length+' rows, '+events.size+' event IDs, '+cases.size+(cases.size===1 ? ' known case ID. ' : ' known case IDs. '),
      rows.length+' filas, '+events.size+' ID de acontecimiento, '+cases.size+(cases.size===1 ? ' ID de caso conocido. ' : ' ID de caso conocidos. ')
    )
    result.replaceChildren(spoken, document.createTextNode(note))
  }
  buttons.forEach((button,i) => button.addEventListener('click', () => show(i)))
  reset.addEventListener('click', () => show(0))
  root.querySelector('.cc-controls').hidden = reset.hidden = false
}
mountCaseCounter(document.querySelector('[data-case-counter]'))
