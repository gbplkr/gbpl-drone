import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Monitor,
  List,
  FileText,
  Settings,
  ChevronLeft,
  ChevronRight,
  Home,
  Flame
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';

const navItems = [
  { path: '/fire', icon: LayoutDashboard, label: '대시보드', description: 'Dashboard' },
  { path: '/fire/monitoring', icon: Monitor, label: '실시간 모니터링', description: 'Real-Time Monitoring' },
  { path: '/fire/events', icon: List, label: '이벤트 목록', description: 'Event List' },
  { path: '/fire/event/fire-1', icon: FileText, label: '이벤트 상세', description: 'Event Detail' },
];

export default function FireSidebar() {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside 
      className={cn(
        "fixed left-0 top-0 h-screen bg-[#0f0f0f] border-r border-[#2a2a2a] flex flex-col transition-all duration-300 z-50",
        collapsed ? "w-20" : "w-64"
      )}
    >
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-[#2a2a2a]">
        {!collapsed && (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#ff4757] to-orange-500 flex items-center justify-center">
              <Flame className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-white text-sm">화재 감지</h1>
              <p className="text-[10px] text-[#8b95a5]">Fire Detection Platform</p>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#ff4757] to-orange-500 flex items-center justify-center mx-auto">
            <Flame className="w-5 h-5 text-white" />
          </div>
        )}
      </div>

      {/* Back to Home */}
      <div className="px-3 pt-4">
        <Link
          to="/"
          className="flex items-center gap-3 px-3 py-2 rounded-xl text-[#8b95a5] hover:bg-[#1a1a1a] hover:text-white transition-all duration-200"
        >
          <Home className="w-4 h-4" />
          {!collapsed && <span className="text-xs">메인으로 돌아가기</span>}
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 space-y-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path || 
            (item.path !== '/fire' && location.pathname.startsWith(item.path.split('/').slice(0, 3).join('/')));
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group",
                isActive 
                  ? "bg-[#ff4757]/10 text-[#ff4757] border border-[#ff4757]/20" 
                  : "text-[#8b95a5] hover:bg-[#1a1a1a] hover:text-white"
              )}
            >
              <item.icon className={cn("w-5 h-5 flex-shrink-0", isActive && "text-[#ff4757]")} />
              {!collapsed && (
                <div className="flex flex-col">
                  <span className="text-sm font-medium">{item.label}</span>
                  <span className="text-[10px] text-[#8b95a5]">{item.description}</span>
                </div>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Settings */}
      <div className="p-3 border-t border-[#2a2a2a]">
        <button className="flex items-center gap-3 px-3 py-3 rounded-xl text-[#8b95a5] hover:bg-[#1a1a1a] hover:text-white transition-all duration-200 w-full">
          <Settings className="w-5 h-5" />
          {!collapsed && <span className="text-sm font-medium">설정</span>}
        </button>
      </div>

      {/* Collapse Toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 w-6 h-6 bg-[#2a2a2a] rounded-full flex items-center justify-center text-[#8b95a5] hover:text-white hover:bg-[#3a3a3a] transition-all"
      >
        {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
      </button>
    </aside>
  );
}
