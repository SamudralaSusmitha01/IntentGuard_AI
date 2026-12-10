const API_BASE_URL = '/api'

export const TOKEN_KEY = 'intentguard_access_token'

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

type RequestOptions = RequestInit & {
  authenticated?: boolean
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestOptions = {},
): Promise<T> {
  const { authenticated = true, headers, ...requestOptions } = options

  const token = sessionStorage.getItem(TOKEN_KEY)

  const requestHeaders = new Headers(headers)

  if (!(requestOptions.body instanceof FormData)) {
    requestHeaders.set('Content-Type', 'application/json')
  }

  if (authenticated && token) {
    requestHeaders.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...requestOptions,
    headers: requestHeaders,
  })

  if (!response.ok) {
    let message = 'Something went wrong'

    try {
      const errorData = await response.json()
      message =
        typeof errorData.detail === 'string'
          ? errorData.detail
          : message
    } catch {
      message = response.statusText || message
    }

    throw new ApiError(message, response.status)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}