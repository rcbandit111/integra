import { apiUrl } from '../config'

function requestUrl(path: string): string {
  const absoluteUrl = apiUrl(path)
  if (new URL(absoluteUrl).origin !== window.location.origin) {
    return path.startsWith('/') ? path : `/${path}`
  }
  return absoluteUrl
}

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const data: unknown = await response.json()
    if (
      data &&
      typeof data === 'object' &&
      'error' in data &&
      typeof data.error === 'string'
    ) {
      return data.error
    }
  } catch {
    // Response body is empty or not JSON.
  }

  if (response.status === 404) {
    return 'Record not found'
  }

  return `Request failed (${response.status})`
}

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(requestUrl(path), {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  })

  if (!response.ok) {
    throw new ApiError(response.status, await readErrorMessage(response))
  }

  if (response.status === 204) {
    return undefined as T
  }

  return (await response.json()) as T
}
