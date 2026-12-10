import { apiRequest } from './client'

export interface User {
  user_id: number
  username: string
  email: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  username: string
  email: string
  password: string
}

export interface TokenResponse {
  access_token: string
  token_type: string
}

export async function loginUser(
  credentials: LoginRequest,
): Promise<TokenResponse> {
  return apiRequest<TokenResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
    authenticated: false,
  })
}

export async function registerUser(
  data: RegisterRequest,
): Promise<User> {
  return apiRequest<User>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
    authenticated: false,
  })
}

export async function getCurrentUser(): Promise<User> {
  return apiRequest<User>('/auth/me')
}