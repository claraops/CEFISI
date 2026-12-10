import { env } from '@/config/env'

/**
 * Appels à l'API Spring Boot. L'authentification est un JWT dans un cookie HttpOnly (illisible par le
 * JavaScript) ; la protection CSRF reprend le cookie XSRF-TOKEN dans l'en-tête X-XSRF-TOKEN.
 */

export const SESSION_EXPIRED_EVENT = 'cefisi:session-expired'
/** Un 403 sur une lecture ou un 5xx : la page affiche Accès refusé ou Erreur serveur. */
export const FORBIDDEN_EVENT = 'cefisi:forbidden'
export const SERVER_ERROR_EVENT = 'cefisi:server-error'

export class ApiError extends Error {
  readonly status: number
  readonly retryAfterSeconds?: number
  readonly fields?: Record<string, string>

  constructor(
    status: number,
    message: string,
    retryAfterSeconds?: number,
    fields?: Record<string, string>,
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.retryAfterSeconds = retryAfterSeconds
    this.fields = fields
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  /** Ne signale pas la fin de session sur un 401 (vérification silencieuse au démarrage, connexion). */
  quiet401?: boolean
}

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') {
    return null
  }
  const entry = document.cookie.split('; ').find((item) => item.startsWith(`${name}=`))
  return entry ? decodeURIComponent(entry.slice(name.length + 1)) : null
}

/** Le cookie XSRF-TOKEN est posé par le back : on le demande avant la première écriture. */
async function ensureCsrfToken(): Promise<string | null> {
  if (!readCookie('XSRF-TOKEN')) {
    await fetch(`${env.apiBaseUrl}/auth/csrf`, { credentials: 'same-origin' })
  }
  return readCookie('XSRF-TOKEN')
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, quiet401 = false } = options
  const headers: Record<string, string> = { Accept: 'application/json' }

  try {
    if (method !== 'GET') {
      const token = await ensureCsrfToken()
      if (token) {
        headers['X-XSRF-TOKEN'] = token
      }
    }
    // FormData : le navigateur pose lui-même le Content-Type multipart avec sa frontière.
    const isForm = body instanceof FormData
    if (body !== undefined && !isForm) {
      headers['Content-Type'] = 'application/json'
    }

    const response = await fetch(`${env.apiBaseUrl}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
      credentials: 'same-origin',
    })

    if (response.ok) {
      const text = response.status === 204 ? '' : await response.text()
      return (text ? JSON.parse(text) : undefined) as T
    }

    const data = (await response.json().catch(() => null)) as {
      message?: string
      retryAfterSeconds?: number | null
      fields?: Record<string, string> | null
    } | null

    if (response.status === 401 && !quiet401 && typeof window !== 'undefined') {
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
    }

    if (typeof window !== 'undefined') {
      if (response.status === 403 && method === 'GET') {
        window.dispatchEvent(new Event(FORBIDDEN_EVENT))
      } else if (response.status >= 500) {
        window.dispatchEvent(new Event(SERVER_ERROR_EVENT))
      }
    }

    throw new ApiError(
      response.status,
      data?.message ?? 'Erreur inattendue',
      data?.retryAfterSeconds ?? undefined,
      data?.fields ?? undefined,
    )
  } catch (error) {
    if (error instanceof ApiError) {
      throw error
    }
    throw new ApiError(0, 'Le serveur est injoignable.')
  }
}

export const api = {
  get: <T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    apiRequest<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    apiRequest<T>(path, { ...options, method: 'POST', body }),
  put: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    apiRequest<T>(path, { ...options, method: 'PUT', body }),
  patch: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    apiRequest<T>(path, { ...options, method: 'PATCH', body }),
  delete: <T = void>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    apiRequest<T>(path, { ...options, method: 'DELETE' }),
}

/** Télécharge un fichier protégé (cookie de session) puis déclenche l'enregistrement par le navigateur. */
export async function downloadFile(path: string, fileName: string): Promise<void> {
  let response: Response
  try {
    response = await fetch(`${env.apiBaseUrl}${path}`, { credentials: 'same-origin' })
  } catch {
    throw new ApiError(0, 'Le serveur est injoignable.')
  }
  if (!response.ok) {
    const data = (await response.json().catch(() => null)) as { message?: string } | null
    throw new ApiError(response.status, data?.message ?? 'Téléchargement impossible')
  }
  const url = URL.createObjectURL(await response.blob())
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  URL.revokeObjectURL(url)
}
