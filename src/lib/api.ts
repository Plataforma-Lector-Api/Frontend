import type { ApiErrorShape, TokenResponse, User } from '@/types'

const API_URL = (
  (import.meta.env.VITE_API_URL as string | undefined) ?? '/api/v1'
).replace(/\/$/, '')

// Remove credentials left by older versions. New sessions use HttpOnly cookies only.
for (const key of ['lector.access_token', 'lector.refresh_token', 'lector.user']) {
  localStorage.removeItem(key)
}
let currentUser: User | null = null

export class ApiError extends Error {
  status: number
  code?: string
  details?: unknown

  constructor(message: string, status: number, code?: string, details?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

export const tokenStore = {
  getUser(): User | null {
    return currentUser
  },
  setSession(tokens: TokenResponse): void {
    currentUser = tokens.user
  },
  setUser(user: User): void {
    currentUser = user
  },
  clear(): void {
    currentUser = null
  },
}

let refreshPromise: Promise<boolean> | null = null

function clearSession(): void {
  tokenStore.clear()
  window.dispatchEvent(new Event('lector:unauthorized'))
}

async function refreshAccessToken(): Promise<boolean> {
  if (refreshPromise) return refreshPromise

  refreshPromise = (async () => {
    try {
      const response = await fetch(`${API_URL}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
      })
      if (!response.ok) {
        clearSession()
        return false
      }
      const data = (await response.json()) as TokenResponse
      tokenStore.setSession(data)
      return true
    } catch {
      return false
    } finally {
      refreshPromise = null
    }
  })()

  return refreshPromise
}

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown
  auth?: boolean
  skipAuthRefresh?: boolean
}

async function parseError(response: Response): Promise<ApiError> {
  let payload: ApiErrorShape | null = null
  try {
    payload = (await response.json()) as ApiErrorShape
  } catch {
    // Respuesta sin cuerpo JSON.
  }
  const message =
    payload?.error?.message ??
    (response.status === 429
      ? 'Demasiadas solicitudes. Intenta de nuevo en un momento.'
      : 'Ocurrió un error inesperado. Intenta de nuevo.')
  return new ApiError(message, response.status, payload?.error?.code, payload?.error?.details)
}

export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, auth = true, skipAuthRefresh = false, headers, ...rest } = options

  const execute = async (): Promise<Response> => {
    const finalHeaders = new Headers(headers)
    if (body !== undefined && !(body instanceof FormData)) {
      finalHeaders.set('Content-Type', 'application/json')
    }
    return fetch(`${API_URL}${path}`, {
      ...rest,
      credentials: 'include',
      headers: finalHeaders,
      body:
        body === undefined
          ? undefined
          : body instanceof FormData
            ? body
            : JSON.stringify(body),
    })
  }

  let response = await execute()

  if (response.status === 401 && auth && !skipAuthRefresh) {
    const refreshed = await refreshAccessToken()
    if (refreshed) {
      response = await execute()
    }
  }

  if (!response.ok) {
    const error = await parseError(response)
    if (response.status === 401 && auth) clearSession()
    throw error
  }

  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

export async function apiFetchBlob(path: string): Promise<Blob> {
  const execute = async (): Promise<Response> => {
    return fetch(`${API_URL}${path}`, { credentials: 'include' })
  }

  let response = await execute()
  if (response.status === 401) {
    const refreshed = await refreshAccessToken()
    if (refreshed) response = await execute()
  }
  if (!response.ok) {
    throw await parseError(response)
  }
  return response.blob()
}

export { API_URL }
