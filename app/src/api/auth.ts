import { apiFetch } from './client'

export interface LoginPayload {
  email: string
  password: string
}

export interface LoginResponse {
  success: boolean
  token: string
  user: {
    id: string
    name: string
    email: string
    role: string
  }
  message?: string
}

export async function login(payload: LoginPayload): Promise<LoginResponse> {
  const response = await apiFetch('/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
  const data: LoginResponse = await response.json()
  if (!response.ok || !data.success) {
    throw new Error(data.message || 'Login failed')
  }
  return data
}
