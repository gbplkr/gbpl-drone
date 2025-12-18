import { useState, useMemo } from 'react';
import { Search, Filter, ArrowUpDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import WallLayout from '@/components/layout/WallLayout';
import SeverityBadge from '@/components/shared/SeverityBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { inspections } from '@/data/mockData';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { SeverityLevel } from '@/types/inspection';

export default function WallInspectionList() {
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState<'7d' | '30d' | 'all'>('all');
  const [severityFilter, setSeverityFilter] = useState<SeverityLevel | 'all'>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');

  const filteredInspections = useMemo(() => {
    let filtered = [...inspections];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(i => 
        i.buildingName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        i.address.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Date filter
    const now = new Date();
    if (dateFilter !== 'all') {
      const days = dateFilter === '7d' ? 7 : 30;
      filtered = filtered.filter(i => {
        const inspectionDate = new Date(i.inspectionDate);
        const diffDays = Math.floor((now.getTime() - inspectionDate.getTime()) / (1000 * 60 * 60 * 24));
        return diffDays <= days;
      });
    }

    // Severity filter
    if (severityFilter !== 'all') {
      filtered = filtered.filter(i => i.severity === severityFilter);
    }

    // Sort
    filtered.sort((a, b) => {
      const dateA = new Date(a.inspectionDate).getTime();
      const dateB = new Date(b.inspectionDate).getTime();
      return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
    });

    return filtered;
  }, [searchTerm, dateFilter, severityFilter, sortOrder]);

  return (
    <WallLayout title="점검 목록" subtitle="건물 외벽 점검 이력 관리">
      <div className="space-y-6">
        {/* Search and Filters */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-6"
        >
          <div className="flex flex-wrap gap-4">
            {/* Search */}
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8b95a5]" />
              <Input
                placeholder="건물명, 주소 검색..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-[#1a1a1a] border-[#2a2a2a] text-[#e8e8e8] placeholder:text-[#8b95a5] focus:border-[#1e90ff] focus:ring-[#1e90ff]/20"
              />
            </div>

            {/* Date Filter */}
            <div className="flex items-center gap-2 p-1 bg-[#1a1a1a] rounded-xl border border-[#2a2a2a]">
              {(['7d', '30d', 'all'] as const).map((period) => (
                <button
                  key={period}
                  onClick={() => setDateFilter(period)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                    dateFilter === period ? "bg-[#1e90ff] text-white" : "text-[#8b95a5] hover:text-white"
                  )}
                >
                  {period === '7d' ? '최근 7일' : period === '30d' ? '최근 30일' : '전체'}
                </button>
              ))}
            </div>

            {/* Severity Filter */}
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value as SeverityLevel | 'all')}
              className="px-4 py-2 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl text-sm text-[#e8e8e8] focus:border-[#1e90ff] focus:outline-none"
            >
              <option value="all">모든 위험도</option>
              <option value="심각">심각</option>
              <option value="중간">중간</option>
              <option value="경미">경미</option>
              <option value="정상">정상</option>
            </select>

            {/* Sort */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSortOrder(sortOrder === 'newest' ? 'oldest' : 'newest')}
              className="border-[#2a2a2a] text-[#8b95a5] hover:text-white hover:bg-[#1a1a1a]"
            >
              <ArrowUpDown className="w-4 h-4 mr-2" />
              {sortOrder === 'newest' ? '최신순' : '오래된순'}
            </Button>
          </div>
        </motion.div>

        {/* Results Count */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-[#8b95a5]">
            총 <span className="text-[#1e90ff] font-bold">{filteredInspections.length}</span>건의 점검 기록
          </p>
        </div>

        {/* Inspections Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#2a2a2a]">
                  <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase tracking-wider">건물명</th>
                  <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase tracking-wider">점검일</th>
                  <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase tracking-wider">상태</th>
                  <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase tracking-wider">위험도</th>
                  <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase tracking-wider">총 객체</th>
                  <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase tracking-wider">촬영수</th>
                  <th className="text-right p-4 text-xs font-medium text-[#8b95a5] uppercase tracking-wider">액션</th>
                </tr>
              </thead>
              <tbody>
                {filteredInspections.map((inspection, index) => (
                  <motion.tr
                    key={inspection.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.1 + index * 0.03 }}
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
                      <span className={cn(
                        "px-2 py-1 rounded-lg text-xs font-medium",
                        inspection.analysisStatus === 'completed' ? "bg-[#6bcf7f]/10 text-[#6bcf7f]" :
                        inspection.analysisStatus === 'analyzing' ? "bg-[#1e90ff]/10 text-[#1e90ff]" :
                        "bg-[#ffa502]/10 text-[#ffa502]"
                      )}>
                        {inspection.analysisStatus === 'completed' ? '완료' :
                         inspection.analysisStatus === 'analyzing' ? '분석 중' : '대기'}
                      </span>
                    </td>
                    <td className="p-4">
                      <SeverityBadge severity={inspection.severity} />
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-[#e8e8e8]">{inspection.totalObjects}</span>
                        <div className="flex items-center gap-1">
                          <div className="w-2 h-2 rounded-full bg-[#ff6b6b]" title="Crack" />
                          <span className="text-xs text-[#8b95a5]">{inspection.crackCount}</span>
                          <div className="w-2 h-2 rounded-full bg-[#ffa502] ml-1" title="Rebar" />
                          <span className="text-xs text-[#8b95a5]">{inspection.rebarCount}</span>
                          <div className="w-2 h-2 rounded-full bg-[#a55eea] ml-1" title="Spalling" />
                          <span className="text-xs text-[#8b95a5]">{inspection.spallingCount}</span>
                        </div>
                      </div>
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
      </div>
    </WallLayout>
  );
}
