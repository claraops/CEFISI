import { env } from '@/config/env'
import type { Database } from '@/lib/db/types'

/** Client HTTP minimal de l'API Spring Boot (session par cookie + CSRF). */

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

type CsrfState = { headerName: string; token: string }

let csrf: CsrfState | null = null
let csrfRequest: Promise<void> | null = null

function readCookie(name: string) {
  if (typeof document === 'undefined') {
    return null
  }

  const match = document.cookie.match(new RegExp(`(?:^|; )${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}=([^;]*)`))
  return match ? decodeURIComponent(match[1]) : null
}

async function refreshCsrf() {
  const response = await fetch(`${env.apiBaseUrl}/auth/csrf`, {
    credentials: 'include',
    headers: { Accept: 'application/json' },
  })

  if (!response.ok) {
    const cookie = readCookie('XSRF-TOKEN')
    if (cookie) {
      csrf = { headerName: 'X-XSRF-TOKEN', token: cookie }
      return
    }
    throw new ApiError(response.status, 'Jeton CSRF indisponible.')
  }

  const payload = (await response.json()) as {
    headerName?: string
    token?: string
  }

  const cookie = readCookie('XSRF-TOKEN')
  csrf = {
    headerName: payload.headerName ?? 'X-XSRF-TOKEN',
    token: payload.token ?? cookie ?? '',
  }
}

async function ensureCsrf() {
  if (csrf?.token) {
    return
  }

  if (!csrfRequest) {
    csrfRequest = refreshCsrf().finally(() => {
      csrfRequest = null
    })
  }

  await csrfRequest
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: unknown
  /** Délai maximal en millisecondes (utile au démarrage). */
  timeoutMs?: number
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const method = options.method ?? 'GET'

  if (method !== 'GET') {
    await ensureCsrf()
  }

  const run = async () => {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null
    const timer = controller && options.timeoutMs ? setTimeout(() => controller.abort(), options.timeoutMs) : null

    try {
      const response = await fetch(`${env.apiBaseUrl}${path}`, {
        method,
        credentials: 'include',
        signal: controller?.signal,
        headers: {
          Accept: 'application/json',
          ...(options.body === undefined ? {} : { 'Content-Type': 'application/json' }),
          ...(method !== 'GET' && csrf ? { [csrf.headerName]: csrf.token } : {}),
        },
        body: options.body === undefined ? undefined : JSON.stringify(options.body),
      })

      if (!response.ok) {
        const text = await response.text().catch(() => '')
        let message = text
        try {
          const parsed = JSON.parse(text) as { message?: string }
          message = parsed.message ?? text
        } catch {
          // La réponse n'est pas du JSON : on garde le texte brut.
        }
        throw new ApiError(response.status, message || `Erreur ${response.status}.`)
      }

      if (response.status === 204) {
        return undefined as T
      }

      const text = await response.text()
      return (text ? JSON.parse(text) : undefined) as T
    } finally {
      if (timer) {
        clearTimeout(timer)
      }
    }
  }

  try {
    return await run()
  } catch (error) {
    if (error instanceof ApiError && error.status === 403 && method !== 'GET') {
      csrf = null
      await ensureCsrf()
      return run()
    }
    throw error
  }
}

/** Charge la base distante. Renvoie null si l'API n'est pas joignable. */
export async function fetchRemoteDatabase(scope: 'public' | 'full'): Promise<Database | null> {
  try {
    return await apiRequest<Database>(scope === 'public' ? '/public/bootstrap' : '/bootstrap', {
      timeoutMs: 2500,
    })
  } catch {
    return null
  }
}
