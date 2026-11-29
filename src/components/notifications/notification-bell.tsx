import { Bell } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useUnreadNotifications } from '@/hooks/use-notifications'

export function NotificationBell() {
  const { data } = useUnreadNotifications()
  const count = data?.count ?? 0

  return (
    <Link
      to="/notificaciones"
      aria-label={count > 0 ? `${count} notificaciones sin leer` : 'Notificaciones'}
      className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-ink/[0.04] hover:text-ink"
    >
      <Bell className="h-5 w-5" />
      {count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-clay px-1 text-[0.6rem] font-semibold text-white">
          {count > 9 ? '9+' : count}
        </span>
      )}
    </Link>
  )
}