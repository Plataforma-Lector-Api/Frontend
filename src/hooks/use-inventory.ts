import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '@/lib/api'
import type { InventoryItem, Paginated } from '@/types'

export function useInventory(page = 1) {
  return useQuery({
    queryKey: ['inventory', page],
    queryFn: () =>
      apiFetch<Paginated<InventoryItem>>(`/admin/inventory?page=${page}&limit=20`),
  })
}

export function useCreateInventoryItem() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: { content_id: string; codigo: string; ubicacion?: string }) =>
      apiFetch<InventoryItem>('/admin/inventory', { method: 'POST', body }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] })
    },
  })
}

export function useDeleteInventoryItem() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      apiFetch<{ message: string }>(`/admin/inventory/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] })
    },
  })
}

export function useUpdateInventoryItem() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ id, codigo, ubicacion }: { id: string; codigo: string; ubicacion: string | null }) =>
      apiFetch<InventoryItem>(`/admin/inventory/${id}`, { method: 'PATCH', body: { codigo, ubicacion } }),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ['inventory'] })
    },
  })
}
