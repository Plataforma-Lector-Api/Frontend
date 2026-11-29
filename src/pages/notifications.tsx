import { useState } from 'react'
import { Bell, CheckCheck, Loader2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'

import { Page } from '@/components/layout/page'
import { Pagination } from '@/components/pagination'
import { Button } from '@/components/ui/button'
import {
  useMarkAllNotificationsAsRead,
  useMarkNotificationAsRead,
  useNotifications,
} from '@/hooks/use-notifications'
import { formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'

export function NotificationsPage() {
  const [page, setPage] = useState(1)
  const notificationsQuery = useNotifications(page)
  const markOne = useMarkNotificationAsRead()
  const markAll = useMarkAllNotificationsAsRead()

  const notifications = notificationsQuery.data?.data ?? []
  const totalPages = notificationsQuery.data?.meta.total_pages ?? 1

  return (
    <Page>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">Tu actividad</p>
          <h1 className="font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
            Notificaciones
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-muted">
            Avisos de préstamos, reservas y novedades de Lector+.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() =>
            markAll.mutate(undefined, {
              onSuccess: () => toast.success('Notificaciones marcadas como leídas.'),
            })
          }
          disabled={markAll.isPending || notifications.length === 0}
        >
          <CheckCheck className="h-4 w-4" />
          Marcar todas como leídas
        </Button>
      </div>

      {notificationsQuery.isLoading ? (
        <div className="flex items-center justify-center gap-2 py-20 text-sm text-ink-muted">
          <Loader2 className="h-5 w-5 animate-spin text-clay" />
          Cargando notificaciones...
        </div>
      ) : notificationsQuery.isError ? (
        <div className="paper-panel p-8 text-center text-sm text-destructive">
          No se pudieron cargar las notificaciones.
        </div>
      ) : notifications.length === 0 ? (
        <div className="paper-panel p-12 text-center">
          <Bell className="mx-auto h-10 w-10 text-ink-muted" />
          <p className="mt-4 font-display text-xl font-semibold text-ink">Todo al día</p>
          <p className="mt-2 text-sm text-ink-muted">No tienes notificaciones por ahora.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notification) => (
            <article
              key={notification.id}
              className={cn(
                'paper-panel flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between',
                !notification.read && 'border-clay/40 bg-clay/[0.03]',
              )}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-lg font-semibold text-ink">
                    {notification.title}
                  </h2>
                  {!notification.read && <span className="h-2 w-2 rounded-full bg-clay" />}
                </div>
                <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                  {notification.message}
                </p>
                <p className="mt-2 text-xs text-ink-muted">
                  {formatDate(notification.created_at)}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                {notification.link && (
                  <Button variant="outline" size="sm" asChild>
                    <Link to={notification.link}>Ver</Link>
                  </Button>
                )}
                {!notification.read && (
                  <Button
                    size="sm"
                    onClick={() =>
                      markOne.mutate(notification.id, {
                        onSuccess: () => toast.success('Notificación leída.'),
                      })
                    }
                    disabled={markOne.isPending}
                  >
                    Marcar leída
                  </Button>
                )}
              </div>
            </article>
          ))}
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} className="pt-4" />
        </div>
      )}
    </Page>
  )
}