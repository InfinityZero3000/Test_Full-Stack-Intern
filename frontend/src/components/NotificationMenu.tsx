import { Bell, CircleCheck, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

type NotificationItem = {
  id: string;
  title: string;
  body: string;
  tone: 'primary' | 'success';
  unread?: boolean;
};

const notifications: NotificationItem[] = [
  {
    id: 'credits-ready',
    title: 'Credits ready to use',
    body: 'Your latest balance is available in Wallet.',
    tone: 'primary',
    unread: true,
  },
  {
    id: 'feature-access',
    title: 'Workspace updated',
    body: 'Review recent credit activity and unlocked features.',
    tone: 'success',
  },
];

const NotificationMenu = () => {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const unreadCount = notifications.filter((item) => item.unread).length;

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, []);

  return (
    <div className="topbar-action-wrap" ref={menuRef}>
      <button
        type="button"
        className="topbar-icon-button"
        aria-label="Notifications"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <Bell size={21} />
        {unreadCount > 0 && <span className="topbar-notification-dot" />}
      </button>

      {open && (
        <div className="notification-popover">
          <div className="notification-popover-header">
            <strong>Notifications</strong>
            <span>{unreadCount} unread</span>
          </div>
          <div className="notification-list">
            {notifications.map((item) => (
              <div key={item.id} className={`notification-item notification-item-${item.tone}`}>
                <div className="notification-icon">
                  {item.tone === 'primary' ? <Sparkles size={16} /> : <CircleCheck size={16} />}
                </div>
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.body}</p>
                </div>
                {item.unread && <span className="notification-unread-mark" />}
              </div>
            ))}
          </div>
          <Link to="/wallet" className="notification-footer-link" onClick={() => setOpen(false)}>
            Open wallet
          </Link>
        </div>
      )}
    </div>
  );
};

export default NotificationMenu;
