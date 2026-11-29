import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '@/lib/api'
import type { Availability, Loan, Paginated } from '@/types'

export function useLoans(page = 1) {
  return useQuery({
    queryKey: ['loans', page],
    queryFn: () => apiFetch<Paginated<Loan>>(`/loans/me?page=${page}`),
  })
}

export function useAvailability(contentId: string) {
  return useQuery({
    queryKey: ['availability', contentId],
    queryFn: () => apiFetch<Availability>(`/contents/${contentId}/availability`, { auth: false }),
  })
}

export function useLoanAction(action: 'request' | 'return') {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => action === 'request'
      ? apiFetch<Loan>('/loans', { method: 'POST', body: { content_id: id } })
      : apiFetch<Loan>(`/loans/${id}/return`, { method: 'POST' }),
    onSuccess: () => {
      for (const key of ['loans', 'availability', 'notifications', 'inventory']) {
        void client.invalidateQueries({ queryKey: [key] })
      }
    },
  })
}
