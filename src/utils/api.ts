const backendBaseUrl = import.meta.env.VITE_BACKEND_BASE_URL?.replace(/\/+$/, '')

/**
 * Liest die Meldung aus der Fehlerantwort des Backends ({ status, detail, errors }).
 * Rohen Text oder HTML zeigen wir nie an, dann gibt es nur eine kurze Standardmeldung.
 */
export function errorMessageFromBody(body: string, status: number): string {
  try {
    const parsed: unknown = JSON.parse(body)
    if (typeof parsed === 'object' && parsed !== null) {
      const record = parsed as { detail?: unknown; errors?: unknown }
      if (typeof record.errors === 'object' && record.errors !== null) {
        const fieldMessages = Object.values(record.errors).filter(
          (value): value is string => typeof value === 'string',
        )
        if (fieldMessages.length > 0) return fieldMessages.join(' ')
      }
      if (typeof record.detail === 'string' && record.detail) return record.detail
    }
  } catch {
    // Die Antwort ist kein JSON, es gilt die Standardmeldung.
  }
  return status >= 500
    ? `Der Server hat einen Fehler gemeldet (${status}). Bitte versuche es später noch einmal.`
    : `Die Anfrage wurde abgelehnt (${status}).`
}

async function request(path: string, init?: RequestInit): Promise<Response> {
  if (!backendBaseUrl) {
    throw new Error('VITE_BACKEND_BASE_URL ist nicht gesetzt.')
  }

  let response: Response
  try {
    response = await fetch(`${backendBaseUrl}${path}`, init)
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Backend nicht erreichbar: ${error.message}`)
    }
    throw error
  }

  if (!response.ok) {
    throw new Error(errorMessageFromBody(await response.text(), response.status))
  }

  return response
}

export async function getJson<T>(path: string): Promise<T> {
  const response = await request(path)
  return (await response.json()) as T
}

export async function sendJson<T>(
  path: string,
  method: 'POST' | 'PUT' | 'PATCH',
  body: unknown,
): Promise<T> {
  const response = await request(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return (await response.json()) as T
}

export async function deleteResource(path: string): Promise<void> {
  await request(path, { method: 'DELETE' })
}

export function apiErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unbekannter Fehler bei der Backend-Anfrage.'
}
