import { Link } from 'react-router-dom'
import { Loading, Message } from '../../components/States.jsx'
import { useNotifications } from '../../context/NotificationContext.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import { useTitle } from '../../hooks/useTitle.js'
import { dateTime } from '../../services/format.js'

export default function Notifications() {
  useTitle('Notifications')
  const { notifications, unread, markRead } = useNotifications()
  const toast = useToast()
  const read = (id) => markRead(id).catch((e) => toast.error(e.message))
  if (!notifications) return <Loading />
  if (!notifications.length) return <Message title="No notifications yet" text="You will hear from us here when an order moves on."><Link className="btn-lime" to="/shop">Go to the shop</Link></Message>
  return (
    <>
      <div className="mb-4 flex min-h-9 items-center justify-between gap-4">
        <p className="text-mute">{unread ? `${unread} unread` : 'All read'}</p>
        {unread > 0 && <button className="link text-sm" onClick={() => read()}>Mark all as read</button>}
      </div>
      <ul className="card divide-y divide-line">
        {notifications.map((n) => (
          <li key={n.id}>
            <Link to={n.order_id ? `/order/${n.order_id}` : '/contact'} onClick={() => { if (!n.is_read) read(n.id) }} className="flex items-start gap-3 p-4 hover:bg-raised">
              <span className={`mt-2 h-2 w-2 shrink-0 rounded-full ${n.is_read ? '' : 'bg-accent'}`} />
              <span className="min-w-0 flex-1">
                <span className={`block ${n.is_read ? 'text-mute' : 'font-semibold'}`}>{n.title}{!n.is_read && <span className="sr-only"> (unread)</span>}</span>
                <span className="block whitespace-pre-line break-words text-sm text-mute">{n.message}</span>
                <time className="mt-1 block text-[13px] text-faint">{dateTime(n.created_at)}</time>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
