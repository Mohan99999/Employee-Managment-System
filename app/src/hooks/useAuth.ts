import { useNavigate } from '@tanstack/react-router'


export function useAuth() {
  const navigate = useNavigate()

  function getToken(): string | null {
    const token = localStorage.getItem('accessToken')
    if (!token) {
      navigate({ to: '/login' })
      return null
    }
    return token
  }

  function logout() {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('user')
    navigate({ to: '/login' })
  }

  return { getToken, logout }
}
