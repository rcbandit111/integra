import { apiUrl } from '../apiBaseUrl'

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

type AccessTokenGetter = () => Promise<string>

let accessTokenGetter: AccessTokenGetter | null = null

export function setAccessTokenGetter(getter: AccessTokenGetter | null): void {
  accessTokenGetter = getter
}

async function getAccessToken(): Promise<string | null> {
  if (!accessTokenGetter) {
    return null
  }
  return accessTokenGetter()
}

async function readBody(response: Response): Promise<string> {
  return response.text()
}

function parseJson(text: string): unknown {
  if (!text) {
    return undefined
  }
  try {
    return JSON.parse(text) as unknown
  } catch {
    throw new ApiError(0, 'Backend returned a non-JSON response')
  }
}

async function readErrorMessage(response: Response, text: string): Promise<string> {
  try {
    const data = parseJson(text)
    if (
      data &&
      typeof data === 'object' &&
      'error' in data &&
      typeof data.error === 'string'
    ) {
      return data.error
    }
  } catch (caught) {
    if (caught instanceof ApiError) {
      return caught.message
    }
  }

  if (response.status === 401) {
    return 'Not authenticated'
  }
  if (response.status === 403) {
    return 'Not authorized'
  }
  if (response.status === 404) {
    return 'Record not found'
  }

  return `Request failed (${response.status})`
}

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers)
  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json')
  }
  if (init?.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  if (!headers.has('Authorization')) {
    try {
      const token = await getAccessToken()
      if (token) {
        headers.set('Authorization', `Bearer ${token}`)
      }
    } catch (caught) {
      const message =
        caught instanceof Error ? caught.message : 'Could not get Auth0 access token'
      throw new ApiError(401, message)
    }
  }

  const response = await fetch(apiUrl(path), {
    ...init,
    headers,
  })

  const text = await readBody(response)

  if (!response.ok) {
    throw new ApiError(response.status, await readErrorMessage(response, text))
  }

  if (response.status === 204) {
    return undefined as T
  }

  return parseJson(text) as T
}
