import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Flame, Settings, ChevronRight, Check, ArrowLeft, Filter } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { notifications as initialNotifications } from '@/data/notificationData';
import { Notification, NotificationSource, NotificationSeverity } from '@/types/notification';
import { Button } from '@/components/ui/button';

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

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>(initialNotifications);
  const [sourceFilter, setSourceFilter] = useState<NotificationSource | 'all'>('all');
  const [severityFilter, setSeverityFilter] = useState<NotificationSeverity | 'all'>('all');

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const filteredNotifications = notifications.filter(n => {
    if (sourceFilter !== 'all' && n.source !== sourceFilter) return false;
    if (severityFilter !== 'all' && n.severity !== severityFilter) return false;
    return true;
  });

  const handleMarkAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const handleNotificationClick = (id: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, isRead: true } : n)
    );
  };

  return (
    <div className="min-h-screen bg-[#1a1a1a]">
      {/* Header */}
      <header className="h-16 bg-[#0f0f0f]/80 backdrop-blur-xl border-b border-[#2a2a2a] flex items-center justify-between px-6 sticky top-0 z-40">
        <div className="flex items-center gap-4">
          <Link to="/">
            <Button variant="ghost" className="text-[#8b95a5] hover:text-white">
              <ArrowLeft className="w-4 h-4 mr-2" />
              돌아가기
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-bold text-[#e8e8e8]">알림 센터</h1>
            <p className="text-xs text-[#8b95a5]">Notification Center</p>
          </div>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllAsRead}
            className="flex items-center gap-2 px-4 py-2 text-sm text-[#1e90ff] hover:bg-[#1e90ff]/10 rounded-xl transition-colors"
          >
            <Check className="w-4 h-4" />
            모두 읽음 처리
          </button>
        )}
      </header>

      <main className="max-w-4xl mx-auto p-6">
        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-4 mb-6"
        >
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-[#8b95a5]" />
              <span className="text-sm text-[#8b95a5]">필터:</span>
            </div>
            
            {/* Source Filter */}
            <div className="flex items-center gap-2 p-1 bg-[#1a1a1a] rounded-xl border border-[#2a2a2a]">
              {(['all', 'wall', 'fire', 'system'] as const).map((source) => (
                <button
                  key={source}
                  onClick={() => setSourceFilter(source)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                    sourceFilter === source ? "bg-[#1e90ff] text-white" : "text-[#8b95a5] hover:text-white"
                  )}
                >
                  {source === 'all' ? '전체' : sourceConfig[source].label}
                </button>
              ))}
            </div>

            {/* Severity Filter */}
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value as NotificationSeverity | 'all')}
              className="px-4 py-2 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl text-sm text-[#e8e8e8] focus:border-[#1e90ff] focus:outline-none"
            >
              <option value="all">모든 심각도</option>
              <option value="심각">심각</option>
              <option value="중간">중간</option>
              <option value="경미">경미</option>
            </select>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-[#8b95a5]">
            총 <span className="text-[#1e90ff] font-bold">{filteredNotifications.length}</span>개의 알림
            {unreadCount > 0 && (
              <span className="ml-2">
                (<span className="text-[#ff4757] font-bold">{unreadCount}</span>개 읽지 않음)
              </span>
            )}
          </p>
        </div>

        {/* Notification List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] overflow-hidden"
        >
          {filteredNotifications.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-[#8b95a5]">알림이 없습니다</p>
            </div>
          ) : (
            <div className="divide-y divide-[#1f1f1f]">
              {filteredNotifications.map((notification, index) => {
                const source = sourceConfig[notification.source];
                const severity = severityColors[notification.severity];
                const SourceIcon = source.icon;

                const content = (
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.03 }}
                    className={cn(
                      "flex gap-4 p-5 hover:bg-[#1a1a1a] transition-colors cursor-pointer relative",
                      !notification.isRead && "bg-[#1a1a1a]/50"
                    )}
                    onClick={() => handleNotificationClick(notification.id)}
                  >
                    {/* Unread Indicator */}
                    {!notification.isRead && (
                      <div className="absolute left-2 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#1e90ff]" />
                    )}

                    {/* Thumbnail or Icon */}
                    <div className="flex-shrink-0 ml-3">
                      {notification.thumbnailUrl ? (
                        <div className="w-14 h-14 rounded-xl overflow-hidden bg-[#2a2a2a]">
                          <img
                            src={notification.thumbnailUrl}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : (
                        <div
                          className="w-14 h-14 rounded-xl flex items-center justify-center"
                          style={{ backgroundColor: `${source.color}15` }}
                        >
                          <SourceIcon className="w-6 h-6" style={{ color: source.color }} />
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span
                          className="text-xs font-medium px-2 py-0.5 rounded"
                          style={{ backgroundColor: `${source.color}15`, color: source.color }}
                        >
                          {source.label}
                        </span>
                        <span className={cn("text-xs font-medium px-2 py-0.5 rounded", severity.bg, severity.text)}>
                          {notification.severity}
                        </span>
                        <span className="text-xs text-[#6b7280] font-mono ml-auto">
                          {formatTimeAgo(notification.timestamp)}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-[#e8e8e8] mb-1">
                        {notification.eventType}
                      </p>
                      <p className="text-sm text-[#8b95a5]">
                        {notification.description}
                      </p>
                    </div>

                    {/* Arrow */}
                    {notification.linkTo && (
                      <div className="flex-shrink-0 self-center">
                        <ChevronRight className="w-5 h-5 text-[#8b95a5]" />
                      </div>
                    )}
                  </motion.div>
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
        </motion.div>
      </main>
    </div>
  );
}
