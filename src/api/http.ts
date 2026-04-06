const API_BASE_URL = 'https://dummyjson.com'

export class ApiError extends Error {
  public status: number
  public details: unknown

  public constructor(message: string, status: number, details: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function extractErrorMessage(payload: unknown): string | null {
  if (!isObject(payload)) {
    return null
  }

  const message = payload.message
  if (typeof message === 'string' && message.trim().length > 0) {
    return message
  }

  const error = payload.error
  if (typeof error === 'string' && error.trim().length > 0) {
    return error
  }

  return null
}

export async function httpRequest<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
    ...init,
  })

  const contentType = response.headers.get('content-type') ?? ''
  const payload = contentType.includes('application/json')
    ? ((await response.json()) as unknown)
    : ((await response.text()) as unknown)

  if (!response.ok) {
    const message =
      extractErrorMessage(payload) ??
      `Request failed with status code ${response.status}`
    throw new ApiError(message, response.status, payload)
  }

  return payload as T
}
