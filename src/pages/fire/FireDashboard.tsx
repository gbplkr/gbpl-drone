import { Camera, AlertTriangle, Activity, Flame, ArrowRight, Wifi, WifiOff, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';
import FireLayout from '@/components/layout/FireLayout';
import KPICard from '@/components/shared/KPICard';
import SeverityBadge from '@/components/shared/SeverityBadge';
import { Button } from '@/components/ui/button';
import { fireEvents, fireDashboardStats, fireStatistics, cameras } from '@/data/fireData';
import { motion } from 'framer-motion';

export default function FireDashboard() {
  const recentEvents = fireEvents.slice(0, 5);

  return (
    <FireLayout title="대시보드" subtitle="화재 감지 현황 요약">
      <div className="space-y-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <KPICard
            title="실시간 감시 카메라"
            value={fireDashboardStats.activeCameras}
            subtitle="Active Cameras"
            icon={Camera}
            color="blue"
            delay={0}
          />
          <KPICard
            title="오늘 감지 이벤트"
            value={fireDashboardStats.todayEvents}
            subtitle="Today's Events"
            icon={Flame}
            trend={{ value: 5, isPositive: false }}
            color="red"
            delay={1}
          />
          <KPICard
            title="오탐 비율"
            value={fireDashboardStats.falsePositiveRate}
            subtitle="False Positive Rate %"
            icon={Activity}
            color="green"
            delay={2}
          />
          <KPICard
            title="위험 이벤트 (심각)"
            value={fireDashboardStats.criticalEvents}
            subtitle="Critical Events"
            icon={AlertTriangle}
            trend={{ value: 2, isPositive: false }}
            color="red"
            delay={3}
          />
          <KPICard
            title="최근 드론 업로드"
            value={fireDashboardStats.recentDroneUploads}
            subtitle="Recent Drone Uploads"
            icon={Upload}
            color="yellow"
            delay={4}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Fire Events Table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.4 }}
            className="lg:col-span-2 bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] overflow-hidden"
          >
            <div className="p-6 border-b border-[#2a2a2a] flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#e8e8e8]">최근 화재 이벤트</h2>
                <p className="text-xs text-[#8b95a5]">Recent Fire Events</p>
              </div>
              <Link to="/fire/events">
                <Button variant="ghost" size="sm" className="text-[#ff4757] hover:text-[#ff4757] hover:bg-[#ff4757]/10">
                  전체보기 <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </div>
            
            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#2a2a2a]">
                    <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase tracking-wider">소스</th>
                    <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase tracking-wider">감지 시간</th>
                    <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase tracking-wider">위험도</th>
                    <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase tracking-wider">이벤트 타입</th>
                    <th className="text-right p-4 text-xs font-medium text-[#8b95a5] uppercase tracking-wider">액션</th>
                  </tr>
                </thead>
                <tbody>
                  {recentEvents.map((event, index) => (
                    <motion.tr
                      key={event.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: 0.5 + index * 0.05 }}
                      className="border-b border-[#1f1f1f] hover:bg-[#1a1a1a] transition-colors"
                    >
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-md text-xs font-medium ${
                          event.source === 'CCTV' 
                            ? 'bg-[#1e90ff]/10 text-[#1e90ff]' 
                            : 'bg-[#ffa502]/10 text-[#ffa502]'
                        }`}>
                          {event.source}
                        </span>
                      </td>
                      <td className="p-4">
                        <p className="text-sm text-[#e8e8e8] font-mono">
                          {new Date(event.detectionTime).toLocaleString('ko-KR')}
                        </p>
                      </td>
                      <td className="p-4">
                        <SeverityBadge severity={event.severity} />
                      </td>
                      <td className="p-4">
                        <span className="text-sm text-[#e8e8e8]">{event.eventType}</span>
                      </td>
                      <td className="p-4 text-right">
                        <Link to={`/fire/event/${event.id}`}>
                          <Button variant="ghost" size="sm" className="text-[#ff4757] hover:text-[#ff4757] hover:bg-[#ff4757]/10">
                            상세보기
                          </Button>
                        </Link>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Detection Statistics */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.5 }}
              className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-6"
            >
              <h2 className="text-lg font-bold text-[#e8e8e8] mb-1">감지 통계</h2>
              <p className="text-xs text-[#8b95a5] mb-6">Detection Statistics</p>
              
              <div className="space-y-4">
                {/* Flame */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-[#e8e8e8]">화염 (Flame)</span>
                    <span className="text-sm font-bold text-[#ff4757]">{fireStatistics.flame.total}</span>
                  </div>
                  <div className="h-2 bg-[#2a2a2a] rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-[#ff4757] to-[#ff6b6b] rounded-full"
                      style={{ width: `${Math.min((fireStatistics.flame.total / 100) * 100, 100)}%` }}
                    />
                  </div>
                </div>

                {/* Smoke */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-[#e8e8e8]">연기 (Smoke)</span>
                    <span className="text-sm font-bold text-[#8b95a5]">{fireStatistics.smoke.total}</span>
                  </div>
                  <div className="h-2 bg-[#2a2a2a] rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-[#8b95a5] to-[#a0aab8] rounded-full"
                      style={{ width: `${Math.min((fireStatistics.smoke.total / 150) * 100, 100)}%` }}
                    />
                  </div>
                </div>

                {/* Other */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-[#e8e8e8]">기타 (Other)</span>
                    <span className="text-sm font-bold text-[#ffa502]">{fireStatistics.other.total}</span>
                  </div>
                  <div className="h-2 bg-[#2a2a2a] rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-[#ffa502] to-[#ffb732] rounded-full"
                      style={{ width: `${Math.min((fireStatistics.other.total / 20) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Equipment Status */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.6 }}
              className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-6"
            >
              <h2 className="text-lg font-bold text-[#e8e8e8] mb-1">장비 상태</h2>
              <p className="text-xs text-[#8b95a5] mb-6">Equipment Status</p>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-[#1a1a1a] rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#6bcf7f]/10 flex items-center justify-center">
                      <Wifi className="w-5 h-5 text-[#6bcf7f]" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#e8e8e8]">온라인</p>
                      <p className="text-xs text-[#8b95a5]">Online Cameras</p>
                    </div>
                  </div>
                  <span className="text-2xl font-bold text-[#6bcf7f]">{fireDashboardStats.onlineCameras}</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-[#1a1a1a] rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#ff4757]/10 flex items-center justify-center">
                      <WifiOff className="w-5 h-5 text-[#ff4757]" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#e8e8e8]">오프라인</p>
                      <p className="text-xs text-[#8b95a5]">Offline Cameras</p>
                    </div>
                  </div>
                  <span className="text-2xl font-bold text-[#ff4757]">{fireDashboardStats.offlineCameras}</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-[#1a1a1a] rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#ffa502]/10 flex items-center justify-center">
                      <AlertTriangle className="w-5 h-5 text-[#ffa502]" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#e8e8e8]">오류 장비</p>
                      <p className="text-xs text-[#8b95a5]">Error Cameras</p>
                    </div>
                  </div>
                  <span className="text-2xl font-bold text-[#ffa502]">{fireDashboardStats.errorCameras}</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </FireLayout>
  );
}
