import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '../api/client'

export function useCurrentUser() {
  return useQuery({
    queryKey: ['currentUser'],
    queryFn: async () => {
      const response = await apiFetch('/me')
      if (!response.ok) {
        throw new Error('Failed to fetch user')
      }
      const data = await response.json()
      if (!data.success) {
        throw new Error(data.message || 'Failed to fetch user')
      }
      return data.user
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1
  })
}
