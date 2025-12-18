import { Building2, Calendar, AlertTriangle, Camera, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import WallLayout from '@/components/layout/WallLayout';
import KPICard from '@/components/shared/KPICard';
import SeverityBadge from '@/components/shared/SeverityBadge';
import DamageBar from '@/components/shared/DamageBar';
import { Button } from '@/components/ui/button';
import { inspections, dashboardStats, damageStatistics } from '@/data/mockData';
import { motion } from 'framer-motion';

export default function WallDashboard() {
  const recentInspections = inspections.slice(0, 5);

  return (
    <WallLayout title="대시보드" subtitle="외벽 점검 현황 요약">
      <div className="space-y-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <KPICard
            title="점검 건물 수"
            value={dashboardStats.totalBuildings}
            subtitle="Total Inspected Buildings"
            icon={Building2}
            trend={{ value: 12, isPositive: true }}
            color="blue"
            delay={0}
          />
          <KPICard
            title="오늘 점검 수"
            value={dashboardStats.todayInspections}
            subtitle="Today's Inspections"
            icon={Calendar}
            color="green"
            delay={1}
          />
          <KPICard
            title="위험 건물 수"
            value={dashboardStats.highRiskBuildings}
            subtitle="High-Risk Buildings"
            icon={AlertTriangle}
            trend={{ value: 3, isPositive: false }}
            color="red"
            delay={2}
          />
          <KPICard
            title="최근 촬영 수"
            value={dashboardStats.recentShots}
            subtitle="Recent Drone Shots"
            icon={Camera}
            color="yellow"
            delay={3}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Inspections Table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.4 }}
            className="lg:col-span-2 bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] overflow-hidden"
          >
            <div className="p-6 border-b border-[#2a2a2a] flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#e8e8e8]">최근 점검 목록</h2>
                <p className="text-xs text-[#8b95a5]">Recent Inspections</p>
              </div>
              <Link to="/wall/inspections">
                <Button variant="ghost" size="sm" className="text-[#1e90ff] hover:text-[#1e90ff] hover:bg-[#1e90ff]/10">
                  전체보기 <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </div>
            
            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#2a2a2a]">
                    <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase tracking-wider">건물명</th>
                    <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase tracking-wider">점검일</th>
                    <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase tracking-wider">위험도</th>
                    <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase tracking-wider">촬영수</th>
                    <th className="text-right p-4 text-xs font-medium text-[#8b95a5] uppercase tracking-wider">액션</th>
                  </tr>
                </thead>
                <tbody>
                  {recentInspections.map((inspection, index) => (
                    <motion.tr
                      key={inspection.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: 0.5 + index * 0.05 }}
                      className="border-b border-[#1f1f1f] hover:bg-[#1a1a1a] transition-colors"
                    >
                      <td className="p-4">
                        <div>
                          <p className="text-sm font-medium text-[#e8e8e8]">{inspection.buildingName}</p>
                          <p className="text-xs text-[#8b95a5]">{inspection.address}</p>
                        </div>
                      </td>
                      <td className="p-4">
                        <p className="text-sm text-[#e8e8e8]">{inspection.inspectionDate}</p>
                      </td>
                      <td className="p-4">
                        <SeverityBadge severity={inspection.severity} />
                      </td>
                      <td className="p-4">
                        <p className="text-sm text-[#e8e8e8]">{inspection.shotCount}회</p>
                      </td>
                      <td className="p-4 text-right">
                        <Link to={`/wall/inspection/${inspection.id}`}>
                          <Button variant="ghost" size="sm" className="text-[#1e90ff] hover:text-[#1e90ff] hover:bg-[#1e90ff]/10">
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

          {/* Damage Statistics */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.5 }}
            className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-6"
          >
            <h2 className="text-lg font-bold text-[#e8e8e8] mb-1">손상 통계</h2>
            <p className="text-xs text-[#8b95a5] mb-6">Damage Statistics</p>
            
            <div className="space-y-6">
              <DamageBar
                label="균열 (Crack)"
                count={damageStatistics.crack.total}
                maxCount={100}
                color="#ff6b6b"
              />
              <DamageBar
                label="철근 노출 (Rebar)"
                count={damageStatistics.rebar.total}
                maxCount={100}
                color="#ffa502"
              />
              <DamageBar
                label="박리 (Spalling)"
                count={damageStatistics.spalling.total}
                maxCount={100}
                color="#a55eea"
              />
            </div>

            {/* Legend */}
            <div className="mt-6 pt-6 border-t border-[#2a2a2a]">
              <p className="text-xs text-[#8b95a5] mb-3">심각도 분포</p>
              <div className="flex flex-wrap gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#ff4757]" />
                  <span className="text-xs text-[#8b95a5]">심각</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#ffa502]" />
                  <span className="text-xs text-[#8b95a5]">중간</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#ffd93d]" />
                  <span className="text-xs text-[#8b95a5]">경미</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#6bcf7f]" />
                  <span className="text-xs text-[#8b95a5]">정상</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </WallLayout>
  );
}
