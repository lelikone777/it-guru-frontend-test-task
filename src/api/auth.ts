import { httpRequest } from './http'
import type { AuthSession } from '../types'

interface LoginResponse {
  accessToken: string
  refreshToken: string
  id: number
  username: string
  email: string
  firstName: string
  lastName: string
  image: string
}

interface LoginPayload {
  username: string
  password: string
}

export async function loginRequest({
  username,
  password,
}: LoginPayload): Promise<AuthSession> {
  const response = await httpRequest<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      username,
      password,
      expiresInMins: 60,
    }),
  })

  return {
    accessToken: response.accessToken,
    refreshToken: response.refreshToken,
    user: {
      id: response.id,
      username: response.username,
      email: response.email,
      firstName: response.firstName,
      lastName: response.lastName,
      image: response.image,
    },
  }
}
