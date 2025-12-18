import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, Building2, Flame, Settings, ChevronRight, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { notifications as initialNotifications, getUnreadCount } from '@/data/notificationData';
import { Notification, NotificationSource } from '@/types/notification';

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
}

const sourceConfig: Record<NotificationSource, { icon: typeof Building2; color: string; label: string }> = {
  wall: { icon: Building2, color: '#1e90ff', label: '외벽 점검' },
  fire: { icon: Flame, color: '#ff4757', label: '화재 감지' },
  system: { icon: Settings, color: '#8b95a5', label: '시스템' },
};

const severityColors = {
  '심각': { bg: 'bg-[#ff4757]/10', text: 'text-[#ff4757]', dot: 'bg-[#ff4757]' },
  '중간': { bg: 'bg-[#ffa502]/10', text: 'text-[#ffa502]', dot: 'bg-[#ffa502]' },
  '경미': { bg: 'bg-[#ffd93d]/10', text: 'text-[#ffd93d]', dot: 'bg-[#ffd93d]' },
};

const formatTimeAgo = (timestamp: string) => {
  const now = new Date();
  const date = new Date(timestamp);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 1) return '방금 전';
  if (diffMins < 60) return `${diffMins}분 전`;
  if (diffHours < 24) return `${diffHours}시간 전`;
  if (diffDays < 7) return `${diffDays}일 전`;
  return date.toLocaleDateString('ko-KR');
};

export default function NotificationCenter({ isOpen, onClose }: NotificationCenterProps) {
  const [notifications, setNotifications] = useState<Notification[]>(initialNotifications);
  const modalRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  const handleMarkAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const handleNotificationClick = (id: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, isRead: true } : n)
    );
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={modalRef}
          initial={{ opacity: 0, y: -10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.95 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="absolute top-14 right-0 w-[400px] bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] shadow-2xl shadow-black/50 overflow-hidden z-50"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-[#2a2a2a]">
            <div className="flex items-center gap-3">
              <h3 className="text-base font-bold text-[#e8e8e8]">알림</h3>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 bg-[#ff4757] rounded-full text-[10px] text-white font-bold">
                  {unreadCount} 새 알림
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllAsRead}
                  className="flex items-center gap-1 px-2 py-1 text-xs text-[#1e90ff] hover:bg-[#1e90ff]/10 rounded-lg transition-colors"
                >
                  <Check className="w-3 h-3" />
                  모두 읽음
                </button>
              )}
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg hover:bg-[#1a1a1a] transition-colors"
              >
                <X className="w-4 h-4 text-[#8b95a5]" />
              </button>
            </div>
          </div>

          {/* Notification List */}
          <div className="max-h-[420px] overflow-y-auto scrollbar-thin">
            {notifications.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm text-[#8b95a5]">알림이 없습니다</p>
              </div>
            ) : (
              <div className="divide-y divide-[#1f1f1f]">
                {notifications.map((notification) => {
                  const source = sourceConfig[notification.source];
                  const severity = severityColors[notification.severity];
                  const SourceIcon = source.icon;

                  const content = (
                    <div
                      className={cn(
                        "flex gap-3 p-4 hover:bg-[#1a1a1a] transition-colors cursor-pointer relative",
                        !notification.isRead && "bg-[#1a1a1a]/50"
                      )}
                      onClick={() => handleNotificationClick(notification.id)}
                    >
                      {/* Unread Indicator */}
                      {!notification.isRead && (
                        <div className="absolute left-2 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#1e90ff]" />
                      )}

                      {/* Thumbnail or Icon */}
                      <div className="flex-shrink-0 ml-2">
                        {notification.thumbnailUrl ? (
                          <div className="w-12 h-12 rounded-lg overflow-hidden bg-[#2a2a2a]">
                            <img
                              src={notification.thumbnailUrl}
                              alt=""
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ) : (
                          <div
                            className="w-12 h-12 rounded-lg flex items-center justify-center"
                            style={{ backgroundColor: `${source.color}15` }}
                          >
                            <SourceIcon className="w-5 h-5" style={{ color: source.color }} />
                          </div>
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className="text-[10px] font-medium px-1.5 py-0.5 rounded"
                            style={{ backgroundColor: `${source.color}15`, color: source.color }}
                          >
                            {source.label}
                          </span>
                          <span className={cn("text-[10px] font-medium px-1.5 py-0.5 rounded", severity.bg, severity.text)}>
                            {notification.severity}
                          </span>
                        </div>
                        <p className="text-sm font-medium text-[#e8e8e8] mb-1 truncate">
                          {notification.eventType}
                        </p>
                        <p className="text-xs text-[#8b95a5] line-clamp-2 mb-1">
                          {notification.description}
                        </p>
                        <p className="text-[10px] text-[#6b7280] font-mono">
                          {formatTimeAgo(notification.timestamp)}
                        </p>
                      </div>

                      {/* Arrow */}
                      {notification.linkTo && (
                        <div className="flex-shrink-0 self-center">
                          <ChevronRight className="w-4 h-4 text-[#8b95a5]" />
                        </div>
                      )}
                    </div>
                  );

                  return notification.linkTo ? (
                    <Link key={notification.id} to={notification.linkTo}>
                      {content}
                    </Link>
                  ) : (
                    <div key={notification.id}>{content}</div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-3 border-t border-[#2a2a2a]">
            <Link
              to="/notifications"
              onClick={onClose}
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-[#1a1a1a] hover:bg-[#252525] text-sm text-[#8b95a5] hover:text-white transition-colors"
            >
              모든 알림 보기
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export { getUnreadCount };
