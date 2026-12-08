import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { api, ApiError, FORBIDDEN_EVENT, SERVER_ERROR_EVENT, SESSION_EXPIRED_EVENT } from '@/lib/api'

type FetchCall = [string, RequestInit]

function jsonResponse(status: number, body?: unknown) {
  return new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('client API (JWT en cookie HttpOnly + CSRF)', () => {
  const fetchMock = vi.fn()
  const events = new EventTarget()

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock)
    vi.stubGlobal('window', events)
    vi.stubGlobal('document', { cookie: 'XSRF-TOKEN=abc123' })
    fetchMock.mockReset()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('ne joint pas de jeton CSRF à une lecture', async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { ok: true }))

    await api.get('/me')

    const [url, init] = fetchMock.mock.calls[0] as FetchCall
    expect(url).toBe('/api/me')
    expect((init.headers as Record<string, string>)['X-XSRF-TOKEN']).toBeUndefined()
    expect(init.credentials).toBe('same-origin')
  })

  it('joint le jeton CSRF lu dans le cookie à une écriture', async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, {}))

    await api.put('/admin/roles/3/permissions', { permissions: ['PAGES:V'] })

    const [, init] = fetchMock.mock.calls[0] as FetchCall
    const headers = init.headers as Record<string, string>
    expect(headers['X-XSRF-TOKEN']).toBe('abc123')
    expect(headers['Content-Type']).toBe('application/json')
    expect(init.method).toBe('PUT')
    expect(init.body).toBe('{"permissions":["PAGES:V"]}')
  })

  it('demande le jeton CSRF au serveur quand le cookie est absent', async () => {
    const doc = { cookie: '' }
    vi.stubGlobal('document', doc)
    fetchMock.mockImplementation((url: string) => {
      if (url === '/api/auth/csrf') {
        doc.cookie = 'XSRF-TOKEN=fresh'
        return Promise.resolve(jsonResponse(204))
      }
      return Promise.resolve(jsonResponse(200, {}))
    })

    await api.post('/auth/login', { identifier: 'a', password: 'b' })

    expect((fetchMock.mock.calls[0] as FetchCall)[0]).toBe('/api/auth/csrf')
    const headers = (fetchMock.mock.calls[1] as FetchCall)[1].headers as Record<string, string>
    expect(headers['X-XSRF-TOKEN']).toBe('fresh')
  })

  it('renvoie undefined pour une réponse 204', async () => {
    fetchMock.mockResolvedValue(jsonResponse(204))

    await expect(api.post('/auth/logout')).resolves.toBeUndefined()
  })

  it('transforme une erreur du serveur en ApiError avec le délai de blocage', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(429, { message: 'Too many failed attempts', retryAfterSeconds: 900 }),
    )

    const error = await api.post('/auth/login', {}, { quiet401: true }).catch((e: unknown) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).status).toBe(429)
    expect((error as ApiError).retryAfterSeconds).toBe(900)
  })

  it('signale la fin de session sur un 401, sauf en mode silencieux', async () => {
    const listener = vi.fn()
    events.addEventListener(SESSION_EXPIRED_EVENT, listener)
    fetchMock.mockResolvedValue(jsonResponse(401, { message: 'Authentication required' }))

    await api.get('/admin/roles').catch(() => undefined)
    expect(listener).toHaveBeenCalledTimes(1)

    await api.get('/me', { quiet401: true }).catch(() => undefined)
    expect(listener).toHaveBeenCalledTimes(1)
    events.removeEventListener(SESSION_EXPIRED_EVENT, listener)
  })

  it('renvoie une ApiError de statut 0 quand le serveur est injoignable', async () => {
    fetchMock.mockRejectedValue(new TypeError('network'))

    const error = await api.get('/me').catch((e: unknown) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).status).toBe(0)
  })

  it('signale un 403 sur une lecture et un 5xx, mais pas un 403 sur une écriture', async () => {
    const forbidden = vi.fn()
    const serverError = vi.fn()
    events.addEventListener(FORBIDDEN_EVENT, forbidden)
    events.addEventListener(SERVER_ERROR_EVENT, serverError)

    fetchMock.mockResolvedValueOnce(jsonResponse(403, { message: 'Access denied' }))
    await api.get('/admin/roles').catch(() => undefined)
    fetchMock.mockResolvedValueOnce(jsonResponse(403, { message: 'Access denied' }))
    await api.put('/admin/roles/1/permissions', {}).catch(() => undefined)
    fetchMock.mockResolvedValueOnce(jsonResponse(500, { message: 'Unexpected error' }))
    await api.get('/me').catch(() => undefined)

    expect(forbidden).toHaveBeenCalledTimes(1)
    expect(serverError).toHaveBeenCalledTimes(1)
    events.removeEventListener(FORBIDDEN_EVENT, forbidden)
    events.removeEventListener(SERVER_ERROR_EVENT, serverError)
  })
})
