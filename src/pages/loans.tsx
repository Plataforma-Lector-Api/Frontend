import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { Page } from '@/components/layout/page'
import { Button } from '@/components/ui/button'
import { useLoanAction, useLoans } from '@/hooks/use-loans'
import { formatDate } from '@/lib/format'

export function LoansPage() {
  const [page, setPage] = useState(1)
  const loans = useLoans(page)
  const returnLoan = useLoanAction('return')
  return (
    <Page>
      <h1 className="mb-6 font-display text-3xl">Mis préstamos</h1>
      {loans.isLoading && <p>Cargando préstamos…</p>}
      {loans.isError && <p role="alert">No se pudieron cargar los préstamos. <button onClick={() => void loans.refetch()}>Reintentar</button></p>}
      {loans.data?.data.length === 0 && <p>No tienes préstamos registrados.</p>}
      <div className="grid gap-4">
        {loans.data?.data.map((loan) => (
          <article key={loan.id} className="rounded-2xl border bg-card p-5">
            <Link className="font-semibold underline" to={`/contenido/${loan.content_id}`}>{loan.content_title}</Link>
            <p className="my-2 text-sm text-ink-muted">Ejemplar {loan.copy_code} · Vence: {formatDate(loan.due_at)}</p>
            <p className="mb-3">{loan.status === 'returned' ? 'Devuelto' : loan.status === 'overdue' ? 'Vencido' : 'Activo'}</p>
            {loan.status !== 'returned' && <Button disabled={returnLoan.isPending} onClick={() => returnLoan.mutate(loan.id, {
              onSuccess: () => toast.success('Préstamo devuelto'),
              onError: (error) => toast.error(error.message),
            })}>Devolver</Button>}
          </article>
        ))}
      </div>
      {loans.data && loans.data.meta.total_pages > 1 && <div className="mt-6 flex items-center gap-4">
        <Button disabled={page === 1} onClick={() => setPage(page - 1)}>Anterior</Button>
        <span>{page} / {loans.data.meta.total_pages}</span>
        <Button disabled={page >= loans.data.meta.total_pages} onClick={() => setPage(page + 1)}>Siguiente</Button>
      </div>}
    </Page>
  )
}
