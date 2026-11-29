import { useState, type FormEvent } from 'react'
import { Loader2, Pencil, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

import { Page } from '@/components/layout/page'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  useCreateInventoryItem,
  useDeleteInventoryItem,
  useInventory,
  useUpdateInventoryItem,
} from '@/hooks/use-inventory'
import { useContents } from '@/hooks/use-contents'
import { formatDate } from '@/lib/format'

export function AdminInventoryPage() {
  const [contentId, setContentId] = useState('')
  const [code, setCode] = useState('')
  const [location, setLocation] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [page, setPage] = useState(1)

  const inventoryQuery = useInventory(page)
  const catalog = useContents({ page: 1, limit: 100 })
  const createItem = useCreateInventoryItem()
  const deleteItem = useDeleteInventoryItem()
  const updateItem = useUpdateInventoryItem()

  const items = inventoryQuery.data?.data ?? []

  function resetForm() {
    setEditingId(null)
    setContentId('')
    setCode('')
    setLocation('')
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!contentId.trim() || !code.trim()) {
      toast.error('Completa el ID del contenido y el código del ejemplar.')
      return
    }
    if (editingId) {
      updateItem.mutate({ id: editingId, codigo: code.trim(), ubicacion: location.trim() || null }, {
        onSuccess: () => { toast.success('Ejemplar actualizado.'); resetForm() },
        onError: (error) => toast.error(error.message),
      })
      return
    }
    createItem.mutate(
      {
        content_id: contentId.trim(),
        codigo: code.trim(),
        ubicacion: location.trim() || undefined,
      },
      {
        onSuccess: () => {
          toast.success('Ejemplar creado.')
          resetForm()
        },
        onError: (error) => toast.error(error.message),
      },
    )
  }

  return (
    <Page>
      <div className="mb-8">
        <p className="eyebrow mb-2">Administración</p>
        <h1 className="font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
          Inventario
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-muted">
          Crea, edita y da de baja ejemplares asociados a los contenidos del catálogo.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="paper-panel grid gap-3 p-5 sm:grid-cols-3">
        <select
          value={contentId}
          onChange={(event) => setContentId(event.target.value)}
          aria-label="Contenido del catálogo"
          disabled={editingId !== null || catalog.isLoading}
          required
          className="h-10 rounded-md border bg-background px-3 text-sm"
        >
          <option value="">Selecciona un contenido</option>
          {editingId && !catalog.data?.data.some((content) => content.id === contentId) && <option value={contentId}>{contentId}</option>}
          {catalog.data?.data.map((content) => <option key={content.id} value={content.id}>{content.title}</option>)}
        </select>
        <Input
          value={code}
          onChange={(event) => setCode(event.target.value)}
          placeholder="Código, ej. EJ-001"
          aria-label="Código del ejemplar"
          maxLength={50}
          required
        />
        <Input
          value={location}
          onChange={(event) => setLocation(event.target.value)}
          placeholder="Ubicación, ej. Estante A"
          aria-label="Ubicación del ejemplar"
          maxLength={100}
        />
        <Button type="submit" disabled={createItem.isPending || updateItem.isPending} className="sm:col-span-3">
          <Plus className="h-4 w-4" />
          {editingId ? 'Guardar cambios' : 'Agregar ejemplar'}
        </Button>
        {editingId && <Button type="button" variant="outline" onClick={resetForm}>Cancelar edición</Button>}
        {catalog.isError && <p role="alert">No se pudo cargar el catálogo. <button type="button" onClick={() => void catalog.refetch()}>Reintentar</button></p>}
      </form>

      <div className="paper-panel mt-6 overflow-x-auto">
        {inventoryQuery.isLoading ? (
          <div className="flex items-center justify-center gap-2 p-12 text-sm text-ink-muted">
            <Loader2 className="h-5 w-5 animate-spin text-clay" />
            Cargando inventario...
          </div>
        ) : inventoryQuery.isError ? (
          <p role="alert" className="p-6">No se pudo cargar el inventario. <button onClick={() => void inventoryQuery.refetch()}>Reintentar</button></p>
        ) : items.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-display text-xl font-semibold text-ink">
              No hay ejemplares
            </p>
            <p className="mt-2 text-sm text-ink-muted">
              Crea el primero con el formulario de arriba.
            </p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/70 text-left text-xs uppercase tracking-wide text-ink-muted">
                <th className="p-3">Contenido</th>
                <th className="p-3">Código</th>
                <th className="p-3">Ubicación</th>
                <th className="p-3">Estado</th>
                <th className="p-3">Creado</th>
                <th className="p-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b border-border/50 last:border-0">
                  <td className="p-3">{item.content_title}</td>
                  <td className="p-3 font-mono text-xs">{item.code}</td>
                  <td className="p-3">{item.location ?? '-'}</td>
                  <td className="p-3">{item.status}</td>
                  <td className="p-3 text-xs text-ink-muted">
                    {formatDate(item.created_at)}
                  </td>
                   <td className="p-3 text-right">
                    <Button variant="ghost" size="icon-sm" aria-label={`Editar ${item.code}`} onClick={() => {
                      setEditingId(item.id); setContentId(item.content_id); setCode(item.code); setLocation(item.location ?? '')
                      window.scrollTo({ top: 0, behavior: 'smooth' })
                    }}><Pencil className="h-4 w-4" /></Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Dar de baja"
                      disabled={deleteItem.isPending || item.status === 'retired' || item.status === 'loaned'}
                      onClick={() =>
                        deleteItem.mutate(item.id, {
                          onSuccess: () => toast.success('Ejemplar dado de baja.'),
                          onError: (error) => toast.error(error.message),
                        })
                      }
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {inventoryQuery.data && inventoryQuery.data.meta.total_pages > 1 && <div className="mt-5 flex items-center gap-4">
        <Button disabled={page === 1} onClick={() => setPage(page - 1)}>Anterior</Button>
        <span>{page} / {inventoryQuery.data.meta.total_pages}</span>
        <Button disabled={page >= inventoryQuery.data.meta.total_pages} onClick={() => setPage(page + 1)}>Siguiente</Button>
      </div>}
    </Page>
  )
}
