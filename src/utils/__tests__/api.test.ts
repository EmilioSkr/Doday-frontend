import { describe, expect, it } from 'vitest'
import { errorMessageFromBody } from '../api'

describe('errorMessageFromBody', () => {
  it('nimmt detail aus dem Fehlerformat des Backends', () => {
    const body = JSON.stringify({
      status: 404,
      detail: 'Aufgabe mit der ID 5 wurde nicht gefunden.',
    })
    expect(errorMessageFromBody(body, 404)).toBe('Aufgabe mit der ID 5 wurde nicht gefunden.')
  })

  it('zeigt bei Validierungsfehlern die Meldungen pro Feld', () => {
    const body = JSON.stringify({
      status: 400,
      detail: 'Die Eingabe ist ungültig.',
      errors: { title: 'Der Titel darf nicht leer sein.', dueDate: 'Das Fälligkeitsdatum fehlt.' },
    })
    expect(errorMessageFromBody(body, 400)).toBe(
      'Der Titel darf nicht leer sein. Das Fälligkeitsdatum fehlt.',
    )
  })

  it('zeigt nie rohen JSON- oder HTML-Text an', () => {
    const springDefault = JSON.stringify({
      timestamp: 'x',
      status: 500,
      error: 'Internal Server Error',
    })
    expect(errorMessageFromBody(springDefault, 500)).toContain(
      'Server hat einen Fehler gemeldet (500)',
    )
    expect(errorMessageFromBody('<html>Bad Gateway</html>', 502)).not.toContain('<html>')
    expect(errorMessageFromBody('', 400)).toBe('Die Anfrage wurde abgelehnt (400).')
  })
})
