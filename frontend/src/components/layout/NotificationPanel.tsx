import { useState, useEffect, useCallback, useRef } from 'react'
import {
  getUnreadCount,
  getNotifications,
  markAsRead,
  markAllAsRead,
  type Notification,
} from '../../api/notifications'
import { AuthApiError } from '../../api/auth'
import { useLiveSync } from '../../lib/live-sync'

// ---------------------------------------------------------------------------
// Bell icon
// ---------------------------------------------------------------------------

function BellIcon({ hasUnread }: { hasUnread: boolean }) {
  return (
    <div className="relative">
      <svg
        width="18" height="18" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 01-3.46 0" />
      </svg>
      {hasUnread && (
        <span
          className="absolute -top-1 -right-1 flex h-2 w-2 rounded-full bg-error"
          aria-hidden="true"
        />
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Single notification row
// ---------------------------------------------------------------------------

function NotificationRow({
  notification,
  onRead,
}: {
  notification: Notification
  onRead: (id: string) => void
}) {
  const isUnread = !notification.readAt

  return (
    <div
      className={`flex items-start gap-3.5 px-4.5 py-3.5 border-b border-line/70 last:border-0 transition-colors ${
        isUnread ? 'bg-orange/5' : 'hover:bg-surface-raised/40'
      }`}
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-start gap-2">
          {isUnread && (
            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-orange animate-pulse" aria-hidden="true" />
          )}
          <p className={`text-[14px] font-semibold leading-snug break-words ${isUnread ? 'text-content' : 'text-muted'}`}>
            {notification.title}
          </p>
        </div>
        <p className="text-[13px] text-muted/90 mt-1 leading-relaxed break-words line-clamp-3">
          {notification.message}
        </p>
        <p className="text-[11.5px] text-muted/70 mt-1.5 font-mono">
          {new Date(notification.createdAt).toLocaleDateString(undefined, {
            month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
          })}
        </p>
      </div>
      {isUnread && (
        <button
          type="button"
          onClick={() => onRead(notification._id)}
          aria-label={`Mark "${notification.title}" as read`}
          className="shrink-0 text-xs font-semibold text-orange hover:text-orange/80 hover:underline focus-visible:outline-none pt-0.5"
        >
          Mark read
        </button>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// NotificationPanel
// ---------------------------------------------------------------------------

type Props = { token: string }

export default function NotificationPanel({ token }: Props) {
  const [open, setOpen] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [markingAll, setMarkingAll] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)

  // Poll unread count every 60 s & update instantly on live sync events
  const fetchCount = useCallback(async () => {
    try {
      const count = await getUnreadCount(token)
      setUnreadCount(count)
    } catch {
      // Non-fatal — count stays stale
    }
  }, [token])

  useLiveSync(() => {
    void fetchCount()
  }, [fetchCount])

  useEffect(() => {
    void fetchCount()
    const id = setInterval(() => { void fetchCount() }, 60_000)
    return () => clearInterval(id)
  }, [fetchCount])

  // Close panel on outside click or Escape key
  useEffect(() => {
    if (!open) return
    function handleClick(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClick)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  async function openPanel() {
    setOpen((v) => !v)
    if (!open) {
      setLoading(true)
      setError(null)
      try {
        const res = await getNotifications(token, { limit: 20 })
        setNotifications(res.data)
      } catch (err) {
        setError(err instanceof AuthApiError ? err.message : 'Could not load notifications.')
      } finally {
        setLoading(false)
      }
    }
  }

  async function handleMarkRead(id: string) {
    try {
      const updated = await markAsRead(token, id)
      setNotifications((prev) => prev.map((n) => (n._id === id ? updated : n)))
      setUnreadCount((c) => Math.max(0, c - 1))
    } catch {
      // Silently fail — user can retry
    }
  }

  async function handleMarkAll() {
    setMarkingAll(true)
    try {
      await markAllAsRead(token)
      setNotifications((prev) => prev.map((n) => ({ ...n, readAt: new Date().toISOString() })))
      setUnreadCount(0)
    } catch {
      // Silently fail
    } finally {
      setMarkingAll(false)
    }
  }

  return (
    <div className={`relative ${open ? 'z-50' : ''}`} ref={panelRef}>
      <button
        type="button"
        onClick={() => void openPanel()}
        className="flex items-center justify-center rounded-lg p-2 text-muted hover:bg-surface-raised hover:text-content transition-colors focus-visible:outline-none"
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
        aria-expanded={open}
        aria-haspopup="true"
      >
        <BellIcon hasUnread={unreadCount > 0} />
        {unreadCount > 0 && (
          <span className="ml-1 text-xs font-semibold text-error" aria-hidden="true">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          className="fixed inset-x-3 top-16 sm:absolute sm:inset-auto sm:right-0 sm:top-full sm:mt-2.5 w-auto sm:w-96 max-w-sm sm:max-w-md rounded-2xl border border-line/90 bg-surface/98 backdrop-blur-md shadow-[0_24px_60px_rgba(0,0,0,0.85),0_0_0_1px_rgba(255,255,255,0.06)] z-50 animate-fade-up overflow-hidden"
          role="dialog"
          aria-label="Notifications"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4.5 py-3.5 border-b border-line bg-surface-raised/40">
            <div className="flex items-center gap-2">
              <p className="text-sm font-bold text-content tracking-tight">Notifications</p>
              {unreadCount > 0 && (
                <span className="rounded-full bg-orange/15 border border-orange/40 px-2 py-0.5 text-[11px] font-bold text-orange">
                  {unreadCount} new
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => void handleMarkAll()}
                disabled={markingAll}
                className="text-xs font-semibold text-orange hover:underline disabled:opacity-50 focus-visible:outline-none"
              >
                {markingAll ? 'Marking…' : 'Mark all read'}
              </button>
            )}
          </div>

          {/* Body */}
          <div className="max-h-88 sm:max-h-96 overflow-y-auto divide-y divide-line/60">
            {loading && (
              <p className="px-4 py-8 text-sm text-muted text-center" aria-live="polite" aria-busy="true">
                Loading…
              </p>
            )}
            {error && (
              <p className="px-4 py-8 text-sm text-error text-center" role="alert">{error}</p>
            )}
            {!loading && !error && notifications.length === 0 && (
              <div className="px-4 py-8 text-center">
                <div className="mx-auto mb-2.5 flex h-10 w-10 items-center justify-center rounded-full bg-surface-raised border border-line text-muted">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
                    <path d="M13.73 21a2 2 0 01-3.46 0" />
                  </svg>
                </div>
                <p className="text-sm font-semibold text-content">No notifications</p>
                <p className="text-xs text-muted mt-0.5">You're completely caught up!</p>
              </div>
            )}
            {!loading && !error && notifications.map((n) => (
              <NotificationRow key={n._id} notification={n} onRead={(id) => void handleMarkRead(id)} />
            ))}
          </div>

          {/* Footer note */}
          <div className="px-4.5 py-2.5 border-t border-line/70 bg-surface-raised/20">
            <p className="text-[11px] text-muted">
              Live updates · In-app notifications
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
