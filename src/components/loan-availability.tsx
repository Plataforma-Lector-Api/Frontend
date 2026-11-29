import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/use-auth'
import { useAvailability, useLoanAction } from '@/hooks/use-loans'

export function LoanAvailability({ contentId }: { contentId: string }) {
  const { isAuthenticated } = useAuth()
  const availability = useAvailability(contentId)
  const requestLoan = useLoanAction('request')
  return <section className="my-6 rounded-2xl border bg-card p-5" aria-label="Disponibilidad para préstamo">
    <h2 className="mb-2 font-semibold">Préstamo de ejemplares</h2>
    {availability.isLoading && <p>Consultando disponibilidad…</p>}
    {availability.isError && <p role="alert">No se pudo consultar el stock. <button onClick={() => void availability.refetch()}>Reintentar</button></p>}
    {availability.data && <>
      <p className="mb-3 text-sm text-ink-muted">{availability.data.available} disponibles de {availability.data.total} ejemplares</p>
      {isAuthenticated ? <Button disabled={!availability.data.available || requestLoan.isPending} onClick={() => requestLoan.mutate(contentId, {
        onSuccess: () => toast.success('Préstamo registrado. Revísalo en Mis préstamos.'),
        onError: (error) => toast.error(error.message),
      })}>{requestLoan.isPending ? 'Registrando…' : availability.data.available ? 'Solicitar préstamo' : 'Sin stock disponible'}</Button>
        : <Button asChild><Link to={`/login?redirect=/contenido/${contentId}`}>Ingresar para solicitar</Link></Button>}
    </>}
  </section>
}
