import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Bell } from 'lucide-react';
import {
  getNotificationsApi,
  markAllNotificationsReadApi,
  markNotificationReadApi,
} from '../api/notifications.api';

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = () => {
    getNotificationsApi()
      .then((res) => {
        setItems(res.data?.data?.items || []);
        setUnreadCount(res.data?.data?.unreadCount || 0);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await markNotificationReadApi(id);
      loadNotifications();
    } catch {
      toast.error('Failed to mark notification as read.');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsReadApi();
      loadNotifications();
    } catch {
      toast.error('Failed to mark all read.');
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((prev) => !prev);
          if (!open) loadNotifications();
        }}
        className="relative h-8 px-2.5 inline-flex items-center gap-1.5 border border-[var(--rule)] text-ink-2 hover:text-ink hover:bg-paper-2 transition font-mono-label"
        aria-label="Notifications"
      >
        <Bell className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Alerts</span>
        {unreadCount > 0 && (
          <span className="inline-flex items-center justify-center px-1.5 py-0.5 bg-accent text-white text-[10px] font-bold">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 mi-surface shadow-xl z-50 overflow-hidden">
          <div className="px-4 py-2.5 border-b border-[var(--rule)] bg-paper-2 flex items-center justify-between">
            <span className="font-mono-label text-ink">Notifications</span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="font-mono-label text-accent-ink hover:underline"
              >
                Mark all read
              </button>
            )}
          </div>
          <div className="max-h-72 overflow-y-auto divide-y divide-[var(--rule)]">
            {items.length === 0 ? (
              <p className="p-4 text-xs text-ink-3 text-center">No notifications yet.</p>
            ) : (
              items.map((n) => (
                <div
                  key={n._id}
                  onClick={() => !n.isRead && handleMarkRead(n._id)}
                  className={`p-3 text-xs cursor-pointer transition-colors hover:bg-paper-2 ${
                    n.isRead ? 'text-ink-3' : 'bg-paper-2/70 text-ink font-medium border-l-2 border-l-accent'
                  }`}
                >
                  <p>{n.message}</p>
                  <span className="font-mono-label text-[10px] text-ink-3 mt-1 block">
                    {new Date(n.createdAt).toLocaleString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
