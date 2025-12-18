import { useState } from 'react';
import { Bell, Search, User } from 'lucide-react';
import { Input } from '@/components/ui/input';
import NotificationCenter, { getUnreadCount } from '@/components/shared/NotificationCenter';

interface HeaderProps {
  title: string;
  subtitle?: string;
  accentColor?: 'blue' | 'red';
}

export default function Header({ title, subtitle, accentColor = 'blue' }: HeaderProps) {
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const unreadCount = getUnreadCount();
  
  const focusColor = accentColor === 'red' ? 'focus:border-[#ff4757] focus:ring-[#ff4757]/20' : 'focus:border-[#1e90ff] focus:ring-[#1e90ff]/20';
  const gradientColor = accentColor === 'red' ? 'from-[#ff4757] to-orange-500' : 'from-blue-500 to-cyan-500';
  
  return (
    <header className="h-16 bg-[#0f0f0f]/80 backdrop-blur-xl border-b border-[#2a2a2a] flex items-center justify-between px-6 sticky top-0 z-40">
      <div>
        <h1 className="text-xl font-bold text-[#e8e8e8]">{title}</h1>
        {subtitle && <p className="text-xs text-[#8b95a5]">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8b95a5]" />
          <Input 
            placeholder="검색..." 
            className={`w-64 pl-10 bg-[#1a1a1a] border-[#2a2a2a] text-[#e8e8e8] placeholder:text-[#8b95a5] ${focusColor}`}
          />
        </div>

        {/* Notifications */}
        <div className="relative">
          <button 
            onClick={() => setIsNotificationOpen(!isNotificationOpen)}
            className="relative p-2 rounded-xl bg-[#1a1a1a] border border-[#2a2a2a] hover:border-[#3a3a3a] transition-all"
          >
            <Bell className="w-5 h-5 text-[#8b95a5]" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#ff4757] rounded-full text-[10px] text-white flex items-center justify-center font-bold">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>
          
          <NotificationCenter 
            isOpen={isNotificationOpen} 
            onClose={() => setIsNotificationOpen(false)} 
          />
        </div>

        {/* User */}
        <button className="flex items-center gap-3 p-2 pr-4 rounded-xl bg-[#1a1a1a] border border-[#2a2a2a] hover:border-[#3a3a3a] transition-all">
          <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${gradientColor} flex items-center justify-center`}>
            <User className="w-4 h-4 text-white" />
          </div>
          <div className="text-left">
            <p className="text-sm font-medium text-[#e8e8e8]">관리자</p>
            <p className="text-[10px] text-[#8b95a5]">Admin</p>
          </div>
        </button>
      </div>
    </header>
  );
}
