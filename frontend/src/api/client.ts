import { apiUrl } from '../apiBaseUrl'

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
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

  if (response.status === 404) {
    return 'Record not found'
  }

  return `Request failed (${response.status})`
}

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(apiUrl(path), {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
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
