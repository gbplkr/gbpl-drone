import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ClipboardList, 
  Building2, 
  FileText,
  Settings,
  ChevronLeft,
  ChevronRight,
  Home,
  ScanLine
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';

const navItems = [
  { path: '/wall', icon: LayoutDashboard, label: '대시보드', description: 'Dashboard' },
  { path: '/wall/analyze', icon: ScanLine, label: '분석', description: 'New Analysis' },
  { path: '/wall/inspections', icon: ClipboardList, label: '점검 목록', description: 'Inspection List' },
  { path: '/wall/inspection/insp-1', icon: Building2, label: '점검 상세', description: 'Inspection Detail' },
  { path: '/wall/analysis/shot-insp-1-1', icon: FileText, label: '분석 상세', description: 'Analysis Detail' },
];

export default function WallSidebar() {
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
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-white text-sm">외벽 점검</h1>
              <p className="text-[10px] text-[#8b95a5]">Inspection Platform</p>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center mx-auto">
            <Building2 className="w-5 h-5 text-white" />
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
          // Exact match for specific paths, or prefix match for dynamic routes
          const isActive = location.pathname === item.path || 
            (item.path.includes('/inspection/') && location.pathname.startsWith('/wall/inspection/')) ||
            (item.path.includes('/analysis/') && location.pathname.startsWith('/wall/analysis/'));
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group",
                isActive 
                  ? "bg-[#1e90ff]/10 text-[#1e90ff] border border-[#1e90ff]/20" 
                  : "text-[#8b95a5] hover:bg-[#1a1a1a] hover:text-white"
              )}
            >
              <item.icon className={cn("w-5 h-5 flex-shrink-0", isActive && "text-[#1e90ff]")} />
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
